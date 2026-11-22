import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { checkStock } from "@/lib/supabaseStock";
import { applyExternalVoucher, validateBlazedVoucher } from "@/lib/voucher";
import { getSupabaseProductBySlug } from "@/lib/supabase";

interface CheckoutItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  size?: string;
  color?: string;
  variation_id?: number;
  slug?: string;
  source?: "supabase"; // undefined = WooCommerce
  giftCard?: {
    value: number;
  };
  bundle?: {
    type: "tee_duo" | "duo";
    category?: "tee" | "pullover" | "hoodie";
    items: Array<{ slug: string; size: string }>;
  };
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

export async function POST(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    console.error("[checkout] STRIPE_SECRET_KEY not set");
    return NextResponse.json({ error: "Stripe nicht konfiguriert" }, { status: 500 });
  }
  const stripe = new Stripe(stripeKey);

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

  // ── Split items by source ─────────────────────────────────────────────
  const wcItems = items.filter((i) => i.source !== "supabase");
  const sbItems = items.filter((i) => i.source === "supabase");
  const giftCardItems = sbItems.filter((i) => Boolean(i.giftCard));
  let voucherForCheckout: { id: string; discount: number; code: string } | null = null;

  if (giftCardItems.length > 0 && couponCode) {
    return NextResponse.json({ error: "Gutscheine können nicht mit einem Rabattcode gekauft werden." }, { status: 400 });
  }
  if (couponCode && sbItems.length > 0) {
    return NextResponse.json({ error: "Gutscheincodes können derzeit nur auf Shop-Artikel angewendet werden." }, { status: 400 });
  }
  if (couponCode && wcItems.length > 0) {
    const estimatedTotal = wcItems.reduce((sum, item) => sum + parseFloat(item.price || "0") * item.quantity, 0);
    const checked = await validateBlazedVoucher(couponCode, estimatedTotal, billing.email);
    if (!checked.valid) return NextResponse.json({ error: checked.error }, { status: 400 });
    voucherForCheckout = { id: checked.voucher.id, discount: checked.discount, code: checked.voucher.code };
  }

  const bundleItems = sbItems.filter((i) => Boolean(i.bundle));
  const duoPrices = { tee: 39.90, pullover: 89.90, hoodie: 99.90 } as const;
  const duoSlugs: Record<"tee" | "pullover" | "hoodie", Set<string>> = {
    tee: new Set(["unisex-t-shirt-good-vibes-weiss", "unisex-bio-baumwoll-t-shirt", "t-shirt-just-keep-moving", "t-shirt-lets-grow-together", "t-shirt-inhale-the-good-stuff", "t-shirt-blazed-outfitters-urban", "t-shirt-blazed-flame-leaf", "t-shirt-blazed-vibes"]),
    pullover: new Set(["just-blazed-signature-crewneck", "pullover-high-life", "pullover-just-keep-moving"]),
    hoodie: new Set(["just-blazed-no-explanation-hoodie", "just-blazed-essential-zip-hoodie", "hoodie-high-life", "hoodie-just-keep-moving-forward", "hoodie-good-times-and-high-times-white-edition"]),
  };
  for (const item of bundleItems) {
    const category = item.bundle?.type === "tee_duo" ? "tee" : item.bundle?.category;
    if (!category || !duoPrices[category] || item.bundle?.items.length !== 2 || item.quantity !== 1) {
      return NextResponse.json({ error: "Ungültiges Duo-Bundle." }, { status: 400 });
    }
    for (const selected of item.bundle.items) {
      if (!selected.slug || !selected.size) return NextResponse.json({ error: "Bitte für beide Pieces eine Größe auswählen." }, { status: 400 });
      if (!duoSlugs[category].has(selected.slug)) return NextResponse.json({ error: "Dieses Piece ist für das gewählte Duo nicht verfügbar." }, { status: 409 });
      const product = await getSupabaseProductBySlug(selected.slug);
      if (!product) return NextResponse.json({ error: "Ein ausgewähltes Piece ist nicht mehr verfügbar." }, { status: 409 });
    }
    item.price = duoPrices[category].toFixed(2);
    item.name = `Blazed ${category === "tee" ? "T-Shirt" : category === "pullover" ? "Pullover" : "Hoodie"} Duo`;
  }

  // ── Stock guard for Founder OS (Supabase) items ────────────────────────
  const stockItems = sbItems.flatMap((item) => {
    if (item.bundle) return item.bundle.items.map((selected) => ({ slug: selected.slug, size: selected.size, quantity: item.quantity }));
    if (item.giftCard) return [];
    return [{ slug: item.slug ?? "", size: item.size ?? "", quantity: item.quantity }];
  });
  if (stockItems.length > 0) {
    const stockResult = await checkStock(stockItems);
    if (!stockResult.ok) {
      return NextResponse.json(
        {
          error: "Einige Artikel sind nicht mehr in der gewünschten Menge verfügbar.",
          insufficient: stockResult.insufficient,
        },
        { status: 409 }
      );
    }
  }

  // Supabase total: trust the cart price (read-only Anon Key, price comes from DB)
  const sbTotal = sbItems.reduce(
    (sum, i) => sum + parseFloat(i.price || "0") * i.quantity,
    0
  );

  // ── WooCommerce order (only for WC items) ─────────────────────────────
  let wcTotal    = 0;
  let wcOrderId: number | null = null;

  if (wcItems.length > 0) {
    const wooUrl    = process.env.WOOCOMMERCE_URL;
    const wooKey    = process.env.WOOCOMMERCE_KEY;
    const wooSecret = process.env.WOOCOMMERCE_SECRET;

    if (!wooUrl || !wooKey || !wooSecret) {
      return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
    }

    const auth      = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
    const lineItems = wcItems.map((item) => {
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

    const wcOrder = await wcRes.json() as { id: number; total: string; order_key: string };
    wcTotal   = parseFloat(wcOrder.total);
    wcOrderId = wcOrder.id;

    if (voucherForCheckout) {
      const checked = await validateBlazedVoucher(voucherForCheckout.code, wcTotal, billing.email);
      if (!checked.valid) {
        await fetch(`${wooUrl}/wp-json/wc/v3/orders/${wcOrder.id}`, { method: "PUT", headers: { "Content-Type": "application/json", Authorization: auth }, body: JSON.stringify({ status: "cancelled" }), cache: "no-store" });
        return NextResponse.json({ error: checked.error }, { status: 400 });
      }
      const feeRes = await fetch(`${wooUrl}/wp-json/wc/v3/orders/${wcOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: auth },
        body: JSON.stringify({ fee_lines: [{ name: "Geschenkgutschein", total: (-checked.discount).toFixed(2), tax_status: "none" }] }),
        cache: "no-store",
      });
      if (!feeRes.ok) return NextResponse.json({ error: "Gutschein konnte nicht auf die Bestellung angewendet werden." }, { status: 502 });
      const discountedOrder = await feeRes.json() as { total: string };
      voucherForCheckout = { id: checked.voucher.id, discount: checked.discount, code: checked.voucher.code };
      wcTotal = parseFloat(discountedOrder.total);
    }

    if (couponCode) {
      console.log("[analytics] coupon_used", { coupon: couponCode, orderId: wcOrder.id });
    }

    // Free WC-only order (100% coupon)
    if (wcTotal === 0 && sbTotal === 0) {
      await fetch(`${wooUrl}/wp-json/wc/v3/orders/${wcOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: auth },
        body: JSON.stringify({ status: "processing" }),
        cache: "no-store",
      });
      if (voucherForCheckout) await applyExternalVoucher({ voucherId: voucherForCheckout.id, externalOrderId: `woo:${wcOrder.id}`, discountApplied: voucherForCheckout.discount, customerEmail: billing.email });
      return NextResponse.json({ free: true, orderId: wcOrder.id });
    }
  }

  // ── Total & Stripe PaymentIntent ──────────────────────────────────────
  const amountCents = Math.round((wcTotal + sbTotal) * 100);

  if (amountCents === 0) {
    // 100% discount — no Stripe charge, but Founder OS stock must still be
    // reserved immediately since there's no webhook to trigger it later.
    if (sbItems.length > 0) {
      const { decrementStock } = await import("@/lib/supabaseStock");
      await decrementStock(
        sbItems.flatMap((i) => i.bundle
          ? i.bundle.items.map((selected) => ({ slug: selected.slug, size: selected.size, quantity: i.quantity }))
          : [{ slug: i.slug ?? "", size: i.size ?? "", quantity: i.quantity }])
      );
    }
    return NextResponse.json({ free: true, orderId: wcOrderId ?? 0 });
  }

  const sbMeta = sbItems.length > 0
    ? JSON.stringify(sbItems.map((i) => ({ name: i.name, qty: i.quantity, price: i.price, size: i.size, slug: i.slug, giftCard: i.giftCard })))
    : undefined;

  const paymentIntent = await stripe.paymentIntents.create({
    amount:   amountCents,
    currency: "eur",
    automatic_payment_methods: { enabled: true },
    metadata: {
      ...(wcOrderId ? { woo_order_id: String(wcOrderId) } : {}),
      ...(sbMeta    ? { sb_items: sbMeta }                : {}),
      ...(voucherForCheckout ? { voucher_id: voucherForCheckout.id, voucher_code: voucherForCheckout.code, voucher_discount: voucherForCheckout.discount.toFixed(2) } : {}),
      customer_name:  `${billing.first_name} ${billing.last_name}`.trim(),
      customer_email: billing.email,
      customer_phone: billing.phone ?? "",
      billing_address: JSON.stringify({
        line1:    billing.address_1,
        line2:    billing.address_2 ?? "",
        city:     billing.city,
        postcode: billing.postcode,
        country:  billing.country,
      }),
    },
    receipt_email: billing.email,
  });

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    orderId:      wcOrderId ?? 0,
  });
}
