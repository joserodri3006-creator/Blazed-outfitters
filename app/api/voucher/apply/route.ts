/**
 * POST /api/voucher/apply
 * ──────────────────────────────────────────────────────────────────
 * Applies a previously validated voucher after a successful payment.
 * Called from the checkout flow (PayPal capture / bar checkout) once
 * the order has been persisted in Supabase.
 *
 * This route performs the actual DB writes:
 *   1. Inserts a row into voucher_redemptions
 *   2. Increments vouchers.uses_count
 *   3. For gift_card: subtracts discountApplied from remaining_value;
 *      sets status='redeemed' when balance hits 0
 *   4. For single_use vouchers that have now exhausted max_uses:
 *      sets status='redeemed'
 *
 * Request body:
 *   { voucherId: string, orderId: string, customerId?: string, discountApplied: number, customerEmail?: string }
 *
 * Success response:
 *   { success: true }
 *
 * Error response:
 *   { success: false, error: string }
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// ── Types ───────────────────────────────────────────────────────────

interface Voucher {
  id:              string
  type:            string
  value:           number
  status:          string
  max_uses:        number | null
  uses_count:      number
  single_use:      boolean
  remaining_value: number | null
}

// ── Handler ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { voucherId, orderId, customerId, discountApplied, customerEmail } = body as {
      voucherId:      string
      orderId:        string
      customerId?:    string
      discountApplied: number
      customerEmail?: string
    }

    // ── Input validation ──────────────────────────────────────────
    if (!voucherId || typeof voucherId !== 'string') {
      return NextResponse.json({ success: false, error: 'Fehlende Gutschein-ID' }, { status: 400 })
    }

    if (!orderId || typeof orderId !== 'string') {
      return NextResponse.json({ success: false, error: 'Fehlende Bestellungs-ID' }, { status: 400 })
    }

    if (typeof discountApplied !== 'number' || discountApplied < 0) {
      return NextResponse.json({ success: false, error: 'Ungültiger Rabattbetrag' }, { status: 400 })
    }

    // ── Supabase (Service Role — bypasses RLS) ────────────────────
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // ── Fetch current voucher state ───────────────────────────────
    // Re-fetch before writing to get the latest uses_count and remaining_value,
    // in case another concurrent checkout slipped in between /redeem and /apply.
    // vouchers table is not yet in the auto-generated Supabase types → cast.
    const { data: rawVoucher, error: fetchError } = await supabase
      .from('vouchers')
      .select('id, type, value, status, max_uses, uses_count, single_use, remaining_value')
      .eq('id', voucherId)
      .maybeSingle()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const voucher = rawVoucher as Voucher | null

    if (fetchError) {
      console.error('Voucher fetch error (apply):', fetchError)
      return NextResponse.json({ success: false, error: 'Gutschein konnte nicht geladen werden' }, { status: 500 })
    }

    if (!voucher) {
      return NextResponse.json({ success: false, error: 'Gutschein nicht gefunden' }, { status: 404 })
    }

    // Guard: refuse to apply an already-redeemed voucher
    if (voucher.status !== 'active') {
      return NextResponse.json({
        success: false,
        error: `Gutschein ist nicht mehr aktiv (Status: ${voucher.status})`,
      }, { status: 409 })
    }

    // ── 1. Insert redemption record ───────────────────────────────
    const { error: redemptionError } = await supabase
      .from('voucher_redemptions')
      .insert({
        voucher_id:       voucherId,
        order_id:         orderId,
        customer_id:      customerId ?? null,
        customer_email:   customerEmail ? customerEmail.trim().toLowerCase() : null,
        discount_applied: Math.round(discountApplied * 100) / 100,
        redeemed_at:      new Date().toISOString(),
      })

    if (redemptionError) {
      console.error('Voucher redemption insert error:', redemptionError)
      return NextResponse.json({
        success: false,
        error:   'Einlösung konnte nicht gespeichert werden',
      }, { status: 500 })
    }

    // ── 2. Increment uses_count ───────────────────────────────────
    const newUsesCount = voucher.uses_count + 1

    // Determine whether to flip the voucher status to 'redeemed' after this use
    const usesExhausted =
      voucher.max_uses !== null && newUsesCount >= voucher.max_uses

    // ── 3. Gift card: subtract balance ───────────────────────────
    if (voucher.type === 'gift_card') {
      const currentBalance  = voucher.remaining_value ?? voucher.value
      const newBalance      = Math.max(0, Math.round((currentBalance - discountApplied) * 100) / 100)
      const balanceDepleted = newBalance <= 0

      const { error: giftCardUpdateError } = await supabase
        .from('vouchers')
        .update({
          uses_count:      newUsesCount,
          remaining_value: newBalance,
          // Deplete status when balance hits 0 (or when max_uses exhausted, whichever comes first)
          status: balanceDepleted || usesExhausted ? 'redeemed' : 'active',
        })
        .eq('id', voucherId)

      if (giftCardUpdateError) {
        console.error('Gift card update error:', giftCardUpdateError)
        // Redemption row already inserted; log and continue rather than failing the checkout
        console.warn(`Voucher ${voucherId} uses_count/remaining_value not updated — requires manual fix`)
      }

      return NextResponse.json({ success: true })
    }

    // ── 4. Non-gift-card: update uses_count (+ status if exhausted) ─
    const voucherUpdate: Record<string, unknown> = { uses_count: newUsesCount }

    if (usesExhausted) {
      voucherUpdate.status = 'redeemed'
    }

    const { error: updateError } = await supabase
      .from('vouchers')
      .update(voucherUpdate)
      .eq('id', voucherId)

    if (updateError) {
      console.error('Voucher uses_count update error:', updateError)
      // Redemption row already inserted; log and continue rather than failing the checkout
      console.warn(`Voucher ${voucherId} uses_count not updated — requires manual fix`)
    }

    return NextResponse.json({ success: true })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unbekannter Fehler'
    console.error('Voucher apply error:', err)
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
