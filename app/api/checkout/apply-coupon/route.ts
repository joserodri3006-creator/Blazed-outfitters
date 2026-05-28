import { NextResponse } from "next/server";
import { affiliateCoupon } from "@/lib/affiliate/service";
import { money, parseMoney } from "@/lib/affiliate/utils";

export async function POST(request: Request) {
  const body = await request.json() as { code?: string; subtotal?: number };
  const coupon = await affiliateCoupon(String(body.code ?? ""));
  if (!coupon || coupon.status !== "active") {
    return NextResponse.json({ valid: false, error: "Rabattcode nicht gefunden." }, { status: 404 });
  }
  const subtotal = parseMoney(body.subtotal);
  const discountPercent = Number(coupon.discount_value);
  const discountAmount = money(subtotal * (discountPercent / 100));
  return NextResponse.json({
    valid: true,
    code: coupon.code,
    discountType: "percent",
    discountValue: discountPercent,
    discountAmount,
    totalAfterDiscount: money(Math.max(0, subtotal - discountAmount)),
    affiliate: { id: coupon.affiliate_id, slug: coupon.slug, displayName: coupon.display_name },
  });
}
