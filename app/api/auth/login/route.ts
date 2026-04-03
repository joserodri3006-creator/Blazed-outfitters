import { NextRequest, NextResponse } from "next/server";
import { setSessionCookie } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(`login:${ip}`, 5)) {
    return NextResponse.json({ error: "Zu viele Versuche. Bitte warte eine Minute." }, { status: 429 });
  }

  const wooUrl = process.env.WOOCOMMERCE_URL;
  const wooKey = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;
  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "Server nicht konfiguriert." }, { status: 500 });
  }

  const { email, password } = await request.json() as { email: string; password: string };

  // Verify credentials via WordPress XMLRPC (built-in, no plugin required)
  const xmlBody = `<?xml version="1.0"?>
<methodCall>
  <methodName>wp.getUsersBlogs</methodName>
  <params>
    <param><value><string>${escapeXml(email)}</string></value></param>
    <param><value><string>${escapeXml(password)}</string></value></param>
  </params>
</methodCall>`;

  const xmlRes = await fetch(`${wooUrl}/xmlrpc.php`, {
    method: "POST",
    headers: { "Content-Type": "text/xml" },
    body: xmlBody,
    cache: "no-store",
  }).catch(() => null);

  if (!xmlRes || !xmlRes.ok) {
    return NextResponse.json({ error: "E-Mail oder Passwort falsch." }, { status: 401 });
  }

  const xmlText = await xmlRes.text();

  // XMLRPC returns a fault element on invalid credentials
  if (xmlText.includes("<fault>") || xmlText.includes("faultCode")) {
    return NextResponse.json({ error: "E-Mail oder Passwort falsch." }, { status: 401 });
  }

  // Credentials valid — fetch WooCommerce customer record
  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
  const custRes = await fetch(
    `${wooUrl}/wp-json/wc/v3/customers?email=${encodeURIComponent(email)}`,
    { headers: { Authorization: auth }, cache: "no-store" }
  );

  const customers = await custRes.json() as Array<{ id: number; email: string; first_name: string; last_name: string }>;
  if (!customers.length) {
    return NextResponse.json({ error: "Konto nicht gefunden." }, { status: 404 });
  }

  const c = customers[0];
  const user = {
    id: c.id,
    email: c.email,
    name: `${c.first_name} ${c.last_name}`.trim() || c.email,
  };

  await setSessionCookie(user);
  return NextResponse.json({ user });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
