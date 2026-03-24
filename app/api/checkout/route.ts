import { NextRequest, NextResponse } from "next/server";

interface CheckoutItem {
  id: number;
  quantity: number;
  size?: string;
  color?: string;
}

export async function POST(request: NextRequest) {
  console.log("[checkout] POST received");

  const url    = process.env.WOOCOMMERCE_URL;
  const key    = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;

  if (!url || !key || !secret) {
    console.error("[checkout] Missing env vars — WOOCOMMERCE_URL:", !!url, "KEY:", !!key, "SECRET:", !!secret);
    return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
  }

  let items: CheckoutItem[];
  try {
    const body = await request.json();
    console.log("[checkout] Request body:", JSON.stringify(body, null, 2));
    ({ items } = body);
    if (!Array.isArray(items) || items.length === 0) throw new Error("items array is empty or missing");
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[checkout] Bad request body:", msg);
    return NextResponse.json({ error: "Invalid request body", detail: msg }, { status: 400 });
  }

  const auth = `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;

  /* Build WooCommerce order payload */
  const lineItems = items.map((item) => {
    const meta: { key: string; value: string }[] = [];
    if (item.size)  meta.push({ key: "Größe", value: item.size });
    if (item.color) meta.push({ key: "Farbe", value: item.color });
    return {
      product_id: item.id,
      quantity:   item.quantity,
      ...(meta.length > 0 ? { meta_data: meta } : {}),
    };
  });

  const orderPayload = { status: "pending", line_items: lineItems };
  console.log("[checkout] Sending to WooCommerce:", `${url}/wp-json/wc/v3/orders`);
  console.log("[checkout] Order payload:", JSON.stringify(orderPayload, null, 2));

  let res: Response;
  try {
    res = await fetch(`${url}/wp-json/wc/v3/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: auth,
      },
      body: JSON.stringify(orderPayload),
      cache: "no-store",
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[checkout] Fetch to WooCommerce failed:", msg);
    return NextResponse.json({ error: "Failed to reach WooCommerce", detail: msg }, { status: 502 });
  }

  console.log("[checkout] WooCommerce response status:", res.status, res.statusText);

  const responseText = await res.text();
  console.log("[checkout] WooCommerce response body:", responseText);

  if (!res.ok) {
    return NextResponse.json(
      {
        error: `WooCommerce order creation failed`,
        status: res.status,
        statusText: res.statusText,
        detail: responseText,
      },
      { status: 502 }
    );
  }

  let order: Record<string, unknown>;
  try {
    order = JSON.parse(responseText);
  } catch (err) {
    console.error("[checkout] Failed to parse WooCommerce response as JSON:", err);
    return NextResponse.json({ error: "Invalid JSON from WooCommerce", detail: responseText }, { status: 502 });
  }

  const links = order._links as Record<string, { href: string }[]> | undefined;
  const payUrl: string =
    links?.["checkout-payment-url"]?.[0]?.href ??
    `${url}/checkout/order-pay/${order.id}/?pay_for_order=true&key=${order.order_key}`;

  console.log("[checkout] Order created:", order.id, "payUrl:", payUrl);

  return NextResponse.json({ payUrl, orderId: order.id });
}
