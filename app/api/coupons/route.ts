import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_KEY!
  );
}

export async function GET(request: NextRequest) {
  const supabase = getSupabase();
  const code = request.nextUrl.searchParams.get("code")?.trim().toUpperCase();
  const orderValue = parseFloat(request.nextUrl.searchParams.get("order_value") ?? "0");

  if (!code) return NextResponse.json({ error: "Code fehlt" }, { status: 400 });

  const { data: voucher, error } = await supabase
    .from("vouchers")
    .select("*")
    .eq("venture", "blazed_outfitters")
    .eq("code", code)
    .single();

  if (error || !voucher) {
    return NextResponse.json({ error: "Ungültiger Rabattcode" }, { status: 404 });
  }

  // Status check
  if (voucher.status !== "active") {
    const msgs: Record<string, string> = {
      redeemed: "Rabattcode wurde bereits vollständig eingelöst",
      expired:  "Rabattcode ist abgelaufen",
      disabled: "Rabattcode ist nicht aktiv",
    };
    return NextResponse.json(
      { error: msgs[voucher.status] ?? "Rabattcode nicht gültig" },
      { status: 400 }
    );
  }

  // Date window
  const now = new Date();
  if (voucher.valid_from && new Date(voucher.valid_from) > now) {
    return NextResponse.json({ error: "Rabattcode ist noch nicht gültig" }, { status: 400 });
  }
  if (voucher.valid_until && new Date(voucher.valid_until) < now) {
    return NextResponse.json({ error: "Rabattcode ist abgelaufen" }, { status: 400 });
  }

  // Min order value
  if (voucher.min_order_value && orderValue > 0 && orderValue < voucher.min_order_value) {
    return NextResponse.json(
      { error: `Mindestbestellwert: €${Number(voucher.min_order_value).toFixed(2)}`, minimum_amount: String(voucher.min_order_value) },
      { status: 400 }
    );
  }

  // Max uses
  if (voucher.max_uses !== null && voucher.uses_count >= voucher.max_uses) {
    return NextResponse.json({ error: "Rabattcode hat das Einlöselimit erreicht" }, { status: 400 });
  }

  // Map to existing checkout format (discount_type + amount)
  let discount_type: string;
  let amount: string;

  if (voucher.type === "discount_pct") {
    discount_type = "percent";
    amount = String(voucher.value);
  } else if (voucher.type === "gift_card") {
    discount_type = "fixed_cart";
    amount = String(voucher.remaining_value ?? voucher.value);
  } else {
    // discount_abs
    discount_type = "fixed_cart";
    amount = String(voucher.value);
  }

  return NextResponse.json({
    code: voucher.code,
    discount_type,
    amount,
    minimum_amount: String(voucher.min_order_value ?? 0),
    voucher_id: voucher.id,
  });
}
