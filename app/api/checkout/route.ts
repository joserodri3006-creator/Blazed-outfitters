import { NextRequest, NextResponse } from "next/server";

interface CheckoutItem {
  id: number;
  quantity: number;
  size?: string;
  color?: string;
}

export async function POST(request: NextRequest) {
  const url    = process.env.WOOCOMMERCE_URL;
  const key    = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;

  if (!url || !key || !secret) {
    return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
  }

  let items: CheckoutItem[];
  try {
    ({ items } = await request.json());
    if (!Array.isArray(items) || items.length === 0) throw new Error("empty");
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const auth = `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;

  /* Build WooCommerce order payload */
  const lineItems = items.map((item) => {
    const meta: { key: string; value: string }[] = [];
    if (item.size)  meta.push({ key: "Größe",  value: item.size });
    if (item.color) meta.push({ key: "Farbe", value: item.color });
    return {
      product_id: item.id,
      quantity:   item.quantity,
      ...(meta.length > 0 ? { meta_data: meta } : {}),
    };
  });

  const res = await fetch(`${url}/wp-json/wc/v3/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: auth,
    },
    body: JSON.stringify({
      status:     "pending",
      line_items: lineItems,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    return NextResponse.json(
      { error: `WooCommerce order creation failed: ${res.status}`, detail: text },
      { status: 502 }
    );
  }

  const order = await res.json();

  /* Prefer the payment URL from _links, fall back to constructed URL */
  const payUrl: string =
    order._links?.["checkout-payment-url"]?.href ??
    `${url}/checkout/order-pay/${order.id}/?pay_for_order=true&key=${order.order_key}`;

  return NextResponse.json({ payUrl, orderId: order.id });
}
