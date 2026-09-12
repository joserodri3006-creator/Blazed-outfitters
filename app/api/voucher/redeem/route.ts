/**
 * POST /api/voucher/redeem
 * ──────────────────────────────────────────────────────────────────
 * Validates a voucher code and calculates the applicable discount.
 * Read-only — NO DB writes here. The actual redemption (incrementing
 * uses_count, inserting into voucher_redemptions) is deferred to
 * POST /api/voucher/apply, which is called from the checkout flow
 * after the payment is confirmed.
 *
 * Request body:
 *   { code: string, order_value: number, venture: string, customer_email?: string }
 *
 * Success response:
 *   { valid: true, discount: number, type: string, code: string, voucherId: string, message: string }
 *
 * Error response:
 *   { valid: false, error: string }
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// ── Types ───────────────────────────────────────────────────────────

type VoucherType = 'discount_pct' | 'discount_abs' | 'gift_card'

interface Voucher {
  id:              string
  code:            string
  venture:         string
  type:            VoucherType
  value:           number           // percentage (0–100) for discount_pct; absolute € for others
  status:          string           // 'active' | 'redeemed' | 'expired' | 'disabled'
  valid_from:      string | null    // ISO timestamp
  valid_until:     string | null    // ISO timestamp; null = no expiry
  min_order_value: number           // minimum cart value before voucher applies (0 = no minimum)
  max_uses:        number | null    // null = unlimited
  uses_count:      number
  single_use:      boolean          // one redemption per customer_email
  remaining_value: number | null    // gift_card only; null for other types
}

// ── Handler ─────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { code, order_value, venture, customer_email } = body as {
      code:            string
      order_value:     number
      venture:         string
      customer_email?: string
    }

    // ── Input validation ──────────────────────────────────────────
    if (!code || typeof code !== 'string' || !code.trim()) {
      return NextResponse.json({ valid: false, error: 'Kein Gutschein-Code angegeben' }, { status: 400 })
    }

    if (typeof order_value !== 'number' || order_value < 0) {
      return NextResponse.json({ valid: false, error: 'Ungültiger Bestellwert' }, { status: 400 })
    }

    if (!venture || typeof venture !== 'string') {
      return NextResponse.json({ valid: false, error: 'Fehlende Venture-Angabe' }, { status: 400 })
    }

    const normalizedCode = code.trim().toUpperCase()

    // ── Supabase (Service Role — bypasses RLS) ────────────────────
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // ── Look up voucher by (UPPER(code), venture) ─────────────────
    // vouchers table is not yet in the auto-generated Supabase types,
    // so we cast the result to our local Voucher type.
    const { data: rawVoucher, error: lookupError } = await supabase
      .from('vouchers')
      .select(
        'id, code, venture, type, value, status, valid_from, valid_until, ' +
        'min_order_value, max_uses, uses_count, single_use, remaining_value'
      )
      .eq('code', normalizedCode)       // store codes normalised as UPPER in DB
      .eq('venture', venture)
      .maybeSingle()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const voucher = rawVoucher as Voucher | null

    if (lookupError) {
      console.error('Voucher lookup error:', lookupError)
      return NextResponse.json({ valid: false, error: 'Gutschein konnte nicht geprüft werden' }, { status: 500 })
    }

    if (!voucher) {
      return NextResponse.json({ valid: false, error: 'Gutschein-Code ungültig' })
    }

    // ── Validation chain ──────────────────────────────────────────
    const now = new Date()

    // 1. Status must be 'active'
    if (voucher.status !== 'active') {
      const statusMessage: Record<string, string> = {
        redeemed: 'Dieser Gutschein wurde bereits vollständig eingelöst',
        expired:  'Dieser Gutschein ist abgelaufen',
        disabled: 'Dieser Gutschein ist nicht mehr gültig',
      }
      return NextResponse.json({
        valid: false,
        error: statusMessage[voucher.status] ?? 'Dieser Gutschein ist nicht aktiv',
      })
    }

    // 2. valid_from <= now
    if (voucher.valid_from && new Date(voucher.valid_from) > now) {
      return NextResponse.json({
        valid: false,
        error: 'Dieser Gutschein ist noch nicht gültig',
      })
    }

    // 3. now <= valid_until (if set)
    if (voucher.valid_until && new Date(voucher.valid_until) < now) {
      return NextResponse.json({
        valid: false,
        error: 'Dieser Gutschein ist abgelaufen',
      })
    }

    // 4. min_order_value <= order_value
    if (voucher.min_order_value > 0 && order_value < voucher.min_order_value) {
      return NextResponse.json({
        valid: false,
        error: `Mindestbestellwert von ${voucher.min_order_value.toFixed(2)} € nicht erreicht`,
      })
    }

    // 5. max_uses: uses_count must be < max_uses (if max_uses set)
    if (voucher.max_uses !== null && voucher.uses_count >= voucher.max_uses) {
      return NextResponse.json({
        valid: false,
        error: 'Dieser Gutschein hat das Einlöselimit erreicht',
      })
    }

    // 6. single_use: check that this customer_email hasn't already redeemed it
    if (voucher.single_use) {
      if (!customer_email) {
        // We can't verify single-use without an email; block as a safety measure
        return NextResponse.json({
          valid: false,
          error: 'Für diesen Gutschein ist eine E-Mail-Adresse erforderlich',
        })
      }

      const { data: existingRedemption, error: redemptionError } = await supabase
        .from('voucher_redemptions')
        .select('id')
        .eq('voucher_id', voucher.id)
        .eq('customer_email', customer_email.trim().toLowerCase())
        .maybeSingle()

      if (redemptionError) {
        console.error('Single-use redemption check error:', redemptionError)
        return NextResponse.json({ valid: false, error: 'Gutschein konnte nicht geprüft werden' }, { status: 500 })
      }

      if (existingRedemption) {
        return NextResponse.json({
          valid: false,
          error: 'Dieser Gutschein wurde von Ihrer E-Mail-Adresse bereits eingelöst',
        })
      }
    }

    // ── Discount calculation ──────────────────────────────────────
    let discount = 0

    if (voucher.type === 'discount_pct') {
      // value is a percentage (e.g. 10 = 10%)
      discount = Math.min(order_value * (voucher.value / 100), order_value)
    } else if (voucher.type === 'discount_abs') {
      // value is an absolute euro amount
      discount = Math.min(voucher.value, order_value)
    } else if (voucher.type === 'gift_card') {
      // remaining_value is the current balance
      const balance = voucher.remaining_value ?? voucher.value
      discount = Math.min(balance, order_value)
    } else {
      // Unknown type — safe fallback
      console.warn(`Unknown voucher type '${voucher.type}' for voucher ${voucher.id}`)
      return NextResponse.json({ valid: false, error: 'Ungültiger Gutschein-Typ' }, { status: 500 })
    }

    // Round to 2 decimal places to avoid floating-point drift
    discount = Math.round(discount * 100) / 100

    // ── Success ───────────────────────────────────────────────────
    const typeLabel: Record<VoucherType, string> = {
      discount_pct: `${voucher.value}% Rabatt`,
      discount_abs: `${voucher.value.toFixed(2)} € Rabatt`,
      gift_card:    'Geschenkkarte',
    }

    return NextResponse.json({
      valid:     true,
      discount,
      type:      voucher.type,
      code:      voucher.code,
      voucherId: voucher.id,
      message:   `Gutschein „${voucher.code}" angewendet — ${typeLabel[voucher.type as VoucherType] ?? voucher.type}`,
    })

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unbekannter Fehler'
    console.error('Voucher redeem error:', err)
    return NextResponse.json({ valid: false, error: message }, { status: 500 })
  }
}
