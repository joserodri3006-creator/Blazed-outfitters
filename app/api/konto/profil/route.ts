import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Nicht eingeloggt." }, { status: 401 });

  const wooUrl = process.env.WOOCOMMERCE_URL;
  const wooKey = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;
  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "Server nicht konfiguriert." }, { status: 500 });
  }

  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
  const res = await fetch(`${wooUrl}/wp-json/wc/v3/customers/${user.id}`, {
    headers: { Authorization: auth },
    cache: "no-store",
  });

  if (!res.ok) return NextResponse.json({ error: "Profil nicht gefunden." }, { status: 404 });

  const customer = await res.json() as {
    first_name: string; last_name: string; email: string;
    billing: Record<string, string>; shipping: Record<string, string>;
  };

  return NextResponse.json({
    first_name: customer.first_name,
    last_name:  customer.last_name,
    email:      customer.email,
    billing:    customer.billing,
    shipping:   customer.shipping,
  });
}

export async function PATCH(request: NextRequest) {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Nicht eingeloggt." }, { status: 401 });

  const wooUrl = process.env.WOOCOMMERCE_URL;
  const wooKey = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;
  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "Server nicht konfiguriert." }, { status: 500 });
  }

  const body = await request.json() as {
    first_name?: string; last_name?: string; email?: string;
    billing?: Record<string, string>; shipping?: Record<string, string>;
  };

  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
  const res = await fetch(`${wooUrl}/wp-json/wc/v3/customers/${user.id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const d = await res.json().catch(() => ({})) as { message?: string };
    return NextResponse.json({ error: d.message ?? "Aktualisierung fehlgeschlagen." }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
