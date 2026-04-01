import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code")?.trim();
  if (!code) return NextResponse.json({ error: "Code fehlt" }, { status: 400 });

  const url    = process.env.WOOCOMMERCE_URL;
  const key    = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;
  if (!url || !key || !secret) return NextResponse.json({ error: "Nicht konfiguriert" }, { status: 500 });

  const auth = `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`;
  const res = await fetch(
    `${url}/wp-json/wc/v3/coupons?code=${encodeURIComponent(code)}`,
    { headers: { Authorization: auth }, cache: "no-store" }
  );

  if (!res.ok) return NextResponse.json({ error: "WooCommerce-Fehler" }, { status: 502 });

  const coupons = await res.json() as {
    code: string;
    discount_type: string;
    amount: string;
    minimum_amount: string;
    maximum_amount: string;
    usage_limit: number | null;
    usage_count: number;
    date_expires: string | null;
  }[];

  if (!coupons.length) return NextResponse.json({ error: "Ungültiger Rabattcode" }, { status: 404 });

  const c = coupons[0];

  // Check expiry
  if (c.date_expires && new Date(c.date_expires) < new Date()) {
    return NextResponse.json({ error: "Rabattcode ist abgelaufen" }, { status: 400 });
  }

  // Check usage limit
  if (c.usage_limit !== null && c.usage_count >= c.usage_limit) {
    return NextResponse.json({ error: "Rabattcode wurde bereits zu oft verwendet" }, { status: 400 });
  }

  return NextResponse.json({
    code:          c.code,
    discount_type: c.discount_type, // "percent" | "fixed_cart" | "fixed_product"
    amount:        c.amount,
    minimum_amount: c.minimum_amount,
  });
}
