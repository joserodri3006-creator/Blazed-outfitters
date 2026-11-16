import { createClient } from "@supabase/supabase-js";

export interface BlazedVoucher {
  id: string;
  code: string;
  venture: string;
  type: "gift_card" | "discount_pct" | "discount_abs";
  value: number;
  status: string;
  valid_from: string | null;
  valid_until: string | null;
  min_order_value: number;
  max_uses: number | null;
  uses_count: number;
  single_use: boolean;
  remaining_value: number | null;
}

function db() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured");
  return createClient(url, key);
}

export async function validateBlazedVoucher(code: string, orderValue: number, customerEmail?: string) {
  const supabase = db();
  const normalized = code.trim().toUpperCase();
  const { data, error } = await supabase
    .from("vouchers")
    .select("id,code,venture,type,value,status,valid_from,valid_until,min_order_value,max_uses,uses_count,single_use,remaining_value")
    .eq("code", normalized)
    .eq("venture", "blazed_outfitters")
    .maybeSingle();
  const voucher = data as BlazedVoucher | null;
  if (error) throw new Error("Gutschein konnte nicht geprüft werden");
  if (!voucher) return { valid: false as const, error: "Gutschein-Code ungültig" };
  const now = new Date();
  if (voucher.status !== "active") return { valid: false as const, error: "Dieser Gutschein ist nicht aktiv" };
  if (voucher.valid_from && new Date(voucher.valid_from) > now) return { valid: false as const, error: "Dieser Gutschein ist noch nicht gültig" };
  if (voucher.valid_until && new Date(voucher.valid_until) < now) return { valid: false as const, error: "Dieser Gutschein ist abgelaufen" };
  if (voucher.min_order_value > 0 && orderValue < voucher.min_order_value) return { valid: false as const, error: `Mindestbestellwert von ${voucher.min_order_value.toFixed(2)} € nicht erreicht` };
  if (voucher.max_uses !== null && voucher.uses_count >= voucher.max_uses) return { valid: false as const, error: "Dieser Gutschein hat das Einlöselimit erreicht" };
  if (voucher.single_use && customerEmail) {
    const { data: redemption, error: redemptionError } = await supabase
      .from("voucher_redemptions")
      .select("id")
      .eq("voucher_id", voucher.id)
      .eq("customer_email", customerEmail.trim().toLowerCase())
      .maybeSingle();
    if (redemptionError) throw new Error("Gutschein konnte nicht geprüft werden");
    if (redemption) return { valid: false as const, error: "Dieser Gutschein wurde von dieser E-Mail-Adresse bereits eingelöst" };
  }
  const balance = voucher.type === "gift_card" ? (voucher.remaining_value ?? voucher.value) : voucher.value;
  const discount = voucher.type === "discount_pct"
    ? Math.min(orderValue * (voucher.value / 100), orderValue)
    : Math.min(balance, orderValue);
  return { valid: true as const, voucher, discount: Math.round(discount * 100) / 100 };
}

export async function applyExternalVoucher(params: {
  voucherId: string;
  externalOrderId: string;
  discountApplied: number;
  customerEmail?: string;
}) {
  const supabase = db();
  const { voucherId, externalOrderId, discountApplied, customerEmail } = params;
  const { data: existing } = await supabase
    .from("voucher_redemptions")
    .select("id")
    .eq("voucher_id", voucherId)
    .eq("external_order_id", externalOrderId)
    .maybeSingle();
  if (existing) return { success: true, duplicate: true };

  const { data: voucher, error: voucherError } = await supabase
    .from("vouchers")
    .select("id,type,status,uses_count,max_uses,value,remaining_value")
    .eq("id", voucherId)
    .maybeSingle();
  if (voucherError || !voucher || voucher.status !== "active") throw new Error("Gutschein ist nicht mehr aktiv");

  const newUses = Number(voucher.uses_count ?? 0) + 1;
  const currentBalance = Number(voucher.remaining_value ?? voucher.value);
  const newBalance = voucher.type === "gift_card"
    ? Math.max(0, Math.round((currentBalance - discountApplied) * 100) / 100)
    : currentBalance;
  const exhausted = (voucher.max_uses !== null && newUses >= voucher.max_uses) || (voucher.type === "gift_card" && newBalance <= 0);

  const { error: redemptionError } = await supabase.from("voucher_redemptions").insert({
    voucher_id: voucherId,
    order_id: null,
    external_order_id: externalOrderId,
    customer_email: customerEmail?.trim().toLowerCase() ?? null,
    discount_applied: Math.round(discountApplied * 100) / 100,
  });
  if (redemptionError && !redemptionError.message.toLowerCase().includes("duplicate")) throw new Error("Gutschein-Einlösung konnte nicht gespeichert werden");

  const update: Record<string, unknown> = { uses_count: newUses };
  if (voucher.type === "gift_card") update.remaining_value = newBalance;
  if (exhausted) update.status = "redeemed";
  const { error: updateError } = await supabase.from("vouchers").update(update).eq("id", voucherId);
  if (updateError) throw new Error("Gutschein-Restguthaben konnte nicht aktualisiert werden");
  return { success: true, duplicate: false, remainingValue: newBalance };
}
