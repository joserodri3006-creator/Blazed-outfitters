import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    console.error("[webhook] STRIPE_SECRET_KEY not set");
    return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });
  }
  const stripe = new Stripe(stripeKey);

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[webhook] STRIPE_WEBHOOK_SECRET not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const body = await request.text();
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("[webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const orderId = intent.metadata?.woo_order_id;

    if (!orderId) {
      console.warn("[webhook] payment_intent.succeeded — no woo_order_id in metadata");
      return NextResponse.json({ received: true });
    }

    const wooUrl    = process.env.WOOCOMMERCE_URL;
    const wooKey    = process.env.WOOCOMMERCE_KEY;
    const wooSecret = process.env.WOOCOMMERCE_SECRET;

    if (!wooUrl || !wooKey || !wooSecret) {
      console.error("[webhook] WooCommerce env vars missing");
      return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
    }

    const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;

    const res = await fetch(`${wooUrl}/wp-json/wc/v3/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: auth },
      body: JSON.stringify({
        status: "processing",
        transaction_id: intent.id,
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error("[webhook] Failed to update WooCommerce order", orderId, res.status, await res.text());
      return NextResponse.json({ error: "WooCommerce update failed" }, { status: 502 });
    }

    console.log(`[webhook] Order ${orderId} → processing (payment_intent: ${intent.id})`);
  }

  return NextResponse.json({ received: true });
}
