import { NextRequest, NextResponse } from "next/server";
import type { CartItem } from "@/lib/cart";

/* ── HTML escaping ────────────────────────────────────────────────────── */

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ── Internal notification email ──────────────────────────────────────── */

function internalAbandonEmailHtml(
  email: string,
  items: CartItem[],
  total: number,
  couponCode?: string
): string {
  const now = new Date().toLocaleString("de-DE", {
    timeZone: "Europe/Berlin",
    dateStyle: "short",
    timeStyle: "short",
  });

  const rows = items
    .map(
      (i) => `
    <tr style="border-bottom:1px solid #eee">
      <td style="padding:10px 12px;font-size:14px">${esc(i.name)}</td>
      <td style="padding:10px 12px;font-size:13px;color:#666">${i.size ? esc(i.size) : "—"}</td>
      <td style="padding:10px 12px;font-size:13px;text-align:center">${i.quantity}</td>
      <td style="padding:10px 12px;font-size:14px;text-align:right;font-weight:700">
        &euro;${(parseFloat(i.price || "0") * i.quantity).toFixed(2)}
      </td>
    </tr>`
    )
    .join("");

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto">

  <div style="background:#0a0a0f;padding:22px 32px">
    <p style="margin:0 0 6px;color:#c8f030;font-size:11px;letter-spacing:0.3em;text-transform:uppercase">Blazed Outfitters</p>
    <h1 style="margin:0;color:#f5f0e8;font-size:18px;font-weight:700">⚠ Warenkorb abgebrochen</h1>
  </div>

  <div style="background:#f9f9f9;padding:28px 32px">
    <table cellpadding="0" cellspacing="0" style="width:100%;font-size:13px;margin-bottom:24px">
      <tr><td style="padding:5px 0;color:#666;width:130px">E-Mail</td>
          <td style="padding:5px 0"><a href="mailto:${esc(email)}" style="color:#4A6B52;font-weight:600">${esc(email)}</a></td></tr>
      <tr><td style="padding:5px 0;color:#666">Gesamtbetrag</td>
          <td style="padding:5px 0;font-size:18px;font-weight:800;color:#1C1914">&euro;${total.toFixed(2)}</td></tr>
      <tr><td style="padding:5px 0;color:#666">Zeitpunkt</td>
          <td style="padding:5px 0">${now}</td></tr>
      ${couponCode ? `<tr><td style="padding:5px 0;color:#666">Rabattcode</td><td style="padding:5px 0;font-weight:600;color:#4A6B52">${esc(couponCode)}</td></tr>` : ""}
    </table>

    <table cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse">
      <thead>
        <tr style="background:#1C1914">
          <th style="padding:10px 12px;text-align:left;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#f5f0e8;font-weight:600">Produkt</th>
          <th style="padding:10px 12px;text-align:left;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#f5f0e8;font-weight:600">Größe</th>
          <th style="padding:10px 12px;text-align:center;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#f5f0e8;font-weight:600">Menge</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;color:#f5f0e8;font-weight:600">Preis</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <table cellpadding="0" cellspacing="0" width="100%" style="border-top:2px solid #1C1914;margin-top:2px">
      <tr>
        <td style="padding-top:12px;font-size:13px;color:#666">Gesamt</td>
        <td style="padding-top:12px;text-align:right;font-size:18px;font-weight:800;color:#1C1914">&euro;${total.toFixed(2)}</td>
      </tr>
    </table>

    <div style="margin-top:24px;padding:16px;background:#fff8e7;border-left:3px solid #c8f030">
      <p style="margin:0;font-size:12px;color:#666;line-height:1.6">
        <strong style="color:#1C1914">Nächster Schritt:</strong><br>
        Brevo sendet automatisch eine Recovery-E-Mail an den Kunden in ~60 Minuten, sofern kein Kauf erfolgt.
        Um die Automation zu überprüfen: <strong>Brevo → Automations → Abandoned Cart Recovery</strong>
      </p>
    </div>
  </div>

  <div style="background:#1C1914;padding:18px 32px">
    <a href="mailto:${esc(email)}" style="color:#c8f030;font-size:12px;letter-spacing:0.15em;text-decoration:none;text-transform:uppercase">
      &rarr; Kunden anschreiben
    </a>
  </div>

</div>`;
}

/* ── Brevo: send transactional email ──────────────────────────────────── */

async function sendBrevoEmail(opts: {
  to: { email: string; name?: string };
  subject: string;
  html: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;
  const sender = process.env.BREVO_SENDER_EMAIL ?? "info@blazedoutfitters.com";

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      sender: { name: "Blazed Outfitters", email: sender },
      to: [opts.to],
      subject: opts.subject,
      htmlContent: opts.html,
    }),
  });

  if (!res.ok) {
    console.error("[abandon] Brevo email error", res.status, await res.json().catch(() => ({})));
  }
}

/* ── Brevo: upsert contact with ABANDONED_CART attribute ──────────────── */

async function upsertBrevoContact(email: string, cartJson: string) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;

  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      email,
      updateEnabled: true,
      attributes: {
        ABANDONED_CART: true,
        CART_ITEMS_JSON: cartJson,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { code?: string };
    // "duplicate_parameter" means contact exists — that's fine, updateEnabled handles it
    if (body.code !== "duplicate_parameter") {
      console.error("[abandon] Brevo contact upsert error", res.status, body);
    }
  } else {
    console.log("[abandon] Brevo contact updated — ABANDONED_CART=true:", email);
  }
}

/* ── Supabase: save abandoned cart ────────────────────────────────────── */

async function saveAbandonedCart(
  email: string,
  items: CartItem[],
  total: number,
  couponCode?: string
) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn("[abandon] Supabase not configured — skipping save");
    return;
  }

  const base = `${url}/rest/v1/abandoned_carts`;
  const headers = {
    "Content-Type": "application/json",
    apikey: key,
    Authorization: `Bearer ${key}`,
  };

  // Delete any existing unrecovered cart for this email first
  await fetch(`${base}?email=eq.${encodeURIComponent(email)}&recovered=eq.false`, {
    method: "DELETE",
    headers: { ...headers, Prefer: "return=minimal" },
  });

  // Insert fresh record
  const res = await fetch(base, {
    method: "POST",
    headers: { ...headers, Prefer: "return=minimal" },
    body: JSON.stringify({
      email,
      cart_items: items.map((i) => ({
        name: i.name,
        slug: i.slug,
        qty: i.quantity,
        price: i.price,
        size: i.size || null,
        image: i.image || null,
      })),
      cart_total: total,
      coupon_code: couponCode ?? null,
    }),
  });

  if (!res.ok) {
    console.error("[abandon] Supabase insert failed", res.status, await res.text().catch(() => ""));
  } else {
    console.log("[abandon] Saved abandoned cart for:", email);
  }
}

/* ── Route handler ────────────────────────────────────────────────────── */

export async function POST(request: NextRequest) {
  let body: { email?: string; items?: CartItem[]; total?: number; couponCode?: string };
  try {
    body = await request.json() as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { email, items, total = 0, couponCode } = body;

  if (!email || !items?.length) {
    return NextResponse.json({ error: "email and items required" }, { status: 400 });
  }

  // Basic email sanity check
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const cartJson = JSON.stringify(
    items.map((i) => ({ name: i.name, qty: i.quantity, size: i.size, price: i.price }))
  );

  const results = await Promise.allSettled([
    saveAbandonedCart(email, items, total, couponCode),
    upsertBrevoContact(email, cartJson),
    sendBrevoEmail({
      to: { email: "info@blazedoutfitters.com", name: "Blazed Outfitters" },
      subject: `Warenkorb abgebrochen — ${email} — €${total.toFixed(2)}`,
      html: internalAbandonEmailHtml(email, items, total, couponCode),
    }),
  ]);

  results.forEach((r, i) => {
    if (r.status === "rejected") {
      console.error(`[abandon] Task ${i} failed:`, r.reason);
    }
  });

  return NextResponse.json({ ok: true });
}
