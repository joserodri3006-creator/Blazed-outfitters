import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

interface CheckoutItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  size?: string;
  color?: string;
  variation_id?: number;
}

interface BillingAddress {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address_1: string;
  address_2?: string;
  city: string;
  postcode: string;
  country: string;
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
  const wooUrl    = process.env.WOOCOMMERCE_URL;
  const wooKey    = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;

  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
  }

  let items: CheckoutItem[];
  let billing: BillingAddress;
  let couponCode: string | undefined;
  try {
    const body = await request.json();
    ({ items, billing, couponCode } = body);
    if (!Array.isArray(items) || items.length === 0) throw new Error("items fehlt");
    if (!billing?.email) throw new Error("billing fehlt");
  } catch (err) {
    return NextResponse.json(
      { error: "Ungültige Anfrage", detail: String(err) },
      { status: 400 }
    );
  }

  /* ── 1. WooCommerce-Bestellung anlegen (status: pending) ───────────── */
  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;

  const lineItems = items.map((item) => {
    const meta: { key: string; value: string }[] = [];
    if (item.size)  meta.push({ key: "Größe", value: item.size });
    if (item.color) meta.push({ key: "Farbe", value: item.color });
    return {
      product_id:   item.id,
      quantity:     item.quantity,
      ...(item.variation_id ? { variation_id: item.variation_id } : {}),
      ...(meta.length > 0   ? { meta_data: meta }                 : {}),
    };
  });

  const shipping = {
    first_name: billing.first_name,
    last_name:  billing.last_name,
    address_1:  billing.address_1,
    address_2:  billing.address_2 ?? "",
    city:       billing.city,
    postcode:   billing.postcode,
    country:    billing.country,
  };

  const wcRes = await fetch(`${wooUrl}/wp-json/wc/v3/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify({
      status:     "pending",
      billing,
      shipping,
      line_items: lineItems,
      ...(couponCode ? { coupon_lines: [{ code: couponCode }] } : {}),
      payment_method:       "stripe",
      payment_method_title: "Kreditkarte (Stripe)",
    }),
    cache: "no-store",
  });

  if (!wcRes.ok) {
    const detail = await wcRes.text();
    console.error("[checkout] WooCommerce error:", wcRes.status, detail);
    return NextResponse.json(
      { error: "Bestellung konnte nicht erstellt werden", detail, woo_status: wcRes.status },
      { status: 502 }
    );
  }

  const order = await wcRes.json() as { id: number; total: string; order_key: string };
  const amountCents = Math.round(parseFloat(order.total) * 100);

  /* ── 2. Kostenlose Bestellung (100% Rabatt) — kein Stripe nötig ────── */
  if (amountCents === 0) {
    // Bestellung direkt auf "processing" setzen
    await fetch(`${wooUrl}/wp-json/wc/v3/orders/${order.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: auth },
      body: JSON.stringify({ status: "processing" }),
      cache: "no-store",
    });
    return NextResponse.json({ free: true, orderId: order.id });
  }

  /* ── 3. Stripe Payment Intent erstellen ────────────────────────────── */
  const paymentIntent = await stripe.paymentIntents.create({
    amount:   amountCents,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    metadata: {
      woo_order_id:  String(order.id),
      woo_order_key: order.order_key,
    },
    receipt_email: billing.email,
  });

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    orderId:      order.id,
  });
}
