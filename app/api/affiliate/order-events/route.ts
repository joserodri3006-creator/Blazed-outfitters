import { NextRequest, NextResponse } from "next/server";
import { cancelOrderCommissions, recordCheckoutEvent } from "@/lib/affiliate/service";
import { AFFILIATE_COOKIE, hashWithSecret, parseMoney } from "@/lib/affiliate/utils";
import { syncCustomerContact } from "@/lib/brevo";

function authorized(request: NextRequest) {
  const secret = process.env.AFFILIATE_EVENT_SECRET;
  return !secret || request.headers.get("x-affiliate-event-secret") === secret;
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json() as Record<string, unknown>;
  const event = String(body.event ?? "checkout_completed");

  if (event === "order_cancelled" || event === "order_refunded" || event === "return_completed") {
    await cancelOrderCommissions(String(body.order_id), event);
    return NextResponse.json({ ok: true });
  }

  const cookieRaw = String(body.affiliate_cookie ?? request.cookies.get(AFFILIATE_COOKIE)?.value ?? "");
  let affiliateCookie: { affiliateId?: string; visitId?: string } | null = null;
  try {
    affiliateCookie = cookieRaw ? JSON.parse(cookieRaw) : null;
  } catch {
    affiliateCookie = null;
  }

  const result = await recordCheckoutEvent({
    orderId: String(body.order_id),
    customerEmailHash: body.customer_email ? hashWithSecret(String(body.customer_email).toLowerCase()) : undefined,
    couponCode: Array.isArray(body.coupon_codes) ? String(body.coupon_codes[0] ?? "") : String(body.coupon_code ?? ""),
    affiliateCookie,
    orderTotal: parseMoney(body.order_total),
    productTotal: parseMoney(body.product_total),
    discountTotal: parseMoney(body.discount_total),
    shippingTotal: parseMoney(body.shipping_total),
    taxTotal: parseMoney(body.tax_total),
    currency: String(body.currency ?? "EUR"),
  });

  let brevoCustomerSynced = false;
  if (typeof body.customer_email === "string" && body.customer_email.trim()) {
    try {
      await syncCustomerContact({
        email: body.customer_email,
        orderDate: typeof body.created_at === "string" ? body.created_at : undefined,
        orderAmount: parseMoney(body.order_total),
        totalOrders: body.total_orders === undefined ? undefined : Number(body.total_orders),
        totalSpent: body.total_spent === undefined ? undefined : parseMoney(body.total_spent),
      });
      brevoCustomerSynced = true;
    } catch (error) {
      console.error("[affiliate-order-events] Brevo customer sync failed:", error);
    }
  }

  return NextResponse.json({ ok: true, brevoCustomerSynced, ...result });
}
