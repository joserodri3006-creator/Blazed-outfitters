import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(`register:${ip}`)) {
    return NextResponse.json({ error: "Zu viele Versuche. Bitte warte eine Minute." }, { status: 429 });
  }

  const wooUrl = process.env.WOOCOMMERCE_URL;
  const wooKey = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;
  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "Server nicht konfiguriert." }, { status: 500 });
  }

  const body = await request.json() as {
    email: string; password: string; first_name: string; last_name: string;
  };

  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;

  // Check if email already exists
  const checkRes = await fetch(
    `${wooUrl}/wp-json/wc/v3/customers?email=${encodeURIComponent(body.email)}`,
    { headers: { Authorization: auth }, cache: "no-store" }
  );
  const existing = await checkRes.json() as unknown[];
  if (existing.length > 0) {
    return NextResponse.json({ error: "Diese E-Mail-Adresse ist bereits registriert." }, { status: 409 });
  }

  // Create customer
  const createRes = await fetch(`${wooUrl}/wp-json/wc/v3/customers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: auth },
    body: JSON.stringify({
      email: body.email,
      password: body.password,
      first_name: body.first_name,
      last_name: body.last_name,
      username: body.email,
    }),
    cache: "no-store",
  });

  if (!createRes.ok) {
    const d = await createRes.json().catch(() => ({})) as { message?: string };
    return NextResponse.json({ error: d.message ?? "Registrierung fehlgeschlagen." }, { status: 400 });
  }

  const customer = await createRes.json() as { id: number; email: string; first_name: string; last_name: string };

  const user = {
    id: customer.id,
    email: customer.email,
    name: `${customer.first_name} ${customer.last_name}`.trim() || customer.email,
  };

  await setSessionCookie(user);
  return NextResponse.json({ user });
}
