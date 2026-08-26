import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { decrementStock } from "@/lib/supabaseStock";

/* ── Types ────────────────────────────────────────────────────────────── */

interface SbItem {
  name: string;
  qty: number;
  price: string;
  size?: string;
  slug?: string;
}

interface BillingAddress {
  line1: string;
  line2?: string;
  city: string;
  postcode: string;
  country: string;
}

/* ── Helpers ──────────────────────────────────────────────────────────── */

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function euroTotal(items: SbItem[]): string {
  return items
    .reduce((sum, i) => sum + parseFloat(i.price || "0") * (i.qty || 1), 0)
    .toFixed(2);
}

/* ── Email templates ──────────────────────────────────────────────────── */

function customerEmailHtml(name: string, items: SbItem[], total: string): string {
  const firstName = esc(name.split(" ")[0] || name || "");

  const rows = items.map(
    (i) => `
    <tr>
      <td style="padding:14px 0;border-bottom:1px solid #e0d9cf;font-size:14px;color:#1C1914">
        <strong>${esc(i.name)}</strong>
        ${i.size ? `<br><span style="font-size:11px;color:#888;text-transform:uppercase;letter-spacing:0.1em">Größe: ${esc(i.size)}</span>` : ""}
      </td>
      <td style="padding:14px 8px;border-bottom:1px solid #e0d9cf;text-align:center;font-size:13px;color:#888;white-space:nowrap">${i.qty}&thinsp;&times;</td>
      <td style="padding:14px 0;border-bottom:1px solid #e0d9cf;text-align:right;font-size:14px;font-weight:700;color:#1C1914;white-space:nowrap">
        &euro;${(parseFloat(i.price || "0") * (i.qty || 1)).toFixed(2)}
      </td>
    </tr>`
  ).join("");

  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Deine Blazed Outfitters Bestellung</title></head>
<body style="margin:0;padding:24px 0;background:#d5ccc0;font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%">

  <!-- Header -->
  <tr><td style="background:#1C1914;padding:36px 44px 28px">
    <p style="margin:0 0 10px;color:#c8f030;font-size:10px;letter-spacing:0.45em;text-transform:uppercase;font-weight:600">Stay Blazed. Stay Low.</p>
    <h1 style="margin:0;color:#f5f0e8;font-size:26px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase">Blazed Outfitters</h1>
  </td></tr>

  <!-- Confirmation message -->
  <tr><td style="background:#1C1914;padding:0 44px 40px">
    <table width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:1px solid rgba(245,240,232,0.08);padding-top:28px">
      <p style="margin:0 0 8px;color:rgba(245,240,232,0.4);font-size:10px;letter-spacing:0.4em;text-transform:uppercase">Bestellbestätigung</p>
      <h2 style="margin:0 0 14px;color:#f5f0e8;font-size:22px;font-weight:700;line-height:1.35">Danke für deine Bestellung${firstName ? `, ${firstName}` : ""}.</h2>
      <p style="margin:0;color:rgba(245,240,232,0.55);font-size:14px;line-height:1.75">
        Deine Bestellung ist eingegangen und wird bearbeitet.<br>
        Du erhältst eine weitere Nachricht, sobald dein Paket unterwegs ist.
      </p>
    </td></tr></table>
  </td></tr>

  <!-- Order items -->
  <tr><td style="background:#f5f0e8;padding:40px 44px 0">
    <p style="margin:0 0 20px;font-size:10px;letter-spacing:0.4em;text-transform:uppercase;color:#1C1914;font-weight:700">Deine Bestellung</p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${rows}
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;border-top:2px solid #1C1914">
      <tr>
        <td style="padding-top:16px;font-size:10px;letter-spacing:0.3em;text-transform:uppercase;color:#888;font-weight:600">Gesamt</td>
        <td style="padding-top:16px;text-align:right;font-size:26px;font-weight:800;color:#1C1914">&euro;${esc(total)}</td>
      </tr>
    </table>
  </td></tr>

  <!-- Spacer -->
  <tr><td style="background:#f5f0e8;padding:0 44px 32px"><div style="height:1px"></div></td></tr>

  <!-- Shipping info -->
  <tr><td style="background:#1C1914;padding:28px 44px">
    <p style="margin:0 0 10px;color:#c8f030;font-size:10px;letter-spacing:0.4em;text-transform:uppercase;font-weight:600">Versand &amp; Lieferung</p>
    <p style="margin:0;color:rgba(245,240,232,0.65);font-size:14px;line-height:1.75">
      Kostenloser Versand in Deutschland<br>
      Lieferzeit: 4&ndash;7 Werktage
    </p>
  </td></tr>

  <!-- Returns -->
  <tr><td style="background:#f5f0e8;padding:24px 44px;border-bottom:1px solid #e0d9cf">
    <p style="margin:0;font-size:13px;color:#666;line-height:1.7">
      <strong style="color:#1C1914">30 Tage Rückgaberecht.</strong>
      Du kannst deine Bestellung innerhalb von 30 Tagen zurückgeben.
      Die Rücksendekosten trägt der Käufer.
    </p>
  </td></tr>

  <!-- Contact -->
  <tr><td style="background:#f5f0e8;padding:20px 44px">
    <p style="margin:0;font-size:13px;color:#666">
      Fragen? Schreib uns:
      <a href="mailto:info@blazedoutfitters.com" style="color:#4A6B52;font-weight:600;text-decoration:none">info@blazedoutfitters.com</a>
    </p>
  </td></tr>

  <!-- Footer -->
  <tr><td style="background:#1C1914;padding:28px 44px">
    <p style="margin:0;color:rgba(245,240,232,0.25);font-size:11px;line-height:1.6;letter-spacing:0.04em">
      &copy; 2026 Blazed Outfitters &middot; R&amp;C Lifestyle UG (haftungsbeschr&auml;nkt) &middot; Frankfurt am Main
    </p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

function internalEmailHtml(
  buyerEmail: string,
  buyerName: string,
  items: SbItem[],
  total: string,
  intentId: string,
  address?: BillingAddress,
  phone?: string
): string {
  const now = new Date().toLocaleString("de-DE", {
    timeZone: "Europe/Berlin",
    dateStyle: "short",
    timeStyle: "short",
  });

  const rows = items.map(
    (i) => `
    <tr style="border-bottom:1px solid #eee">
      <td style="padding:10px 12px;font-size:14px">${esc(i.name)}</td>
      <td style="padding:10px 12px;font-size:13px;color:#666">${i.size ? esc(i.size) : "—"}</td>
      <td style="padding:10px 12px;font-size:13px;text-align:center">${i.qty}</td>
      <td style="padding:10px 12px;font-size:14px;text-align:right;font-weight:700">
        &euro;${(parseFloat(i.price || "0") * (i.qty || 1)).toFixed(2)}
      </td>
    </tr>`
  ).join("");

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto">

  <div style="background:#0a0a0f;padding:22px 32px">
    <p style="margin:0 0 6px;color:#c8f030;font-size:11px;letter-spacing:0.3em;text-transform:uppercase">Blazed Outfitters</p>
    <h1 style="margin:0;color:#f5f0e8;font-size:18px;font-weight:700">Neue Bestellung eingegangen</h1>
  </div>

  <div style="background:#f9f9f9;padding:28px 32px">
    <table cellpadding="0" cellspacing="0" style="width:100%;font-size:13px;margin-bottom:24px">
      <tr><td style="padding:5px 0;color:#666;width:130px;vertical-align:top">Käufer</td>
          <td style="padding:5px 0;font-weight:600">${esc(buyerName || "—")}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">E-Mail</td>
          <td style="padding:5px 0"><a href="mailto:${esc(buyerEmail)}" style="color:#4A6B52">${esc(buyerEmail)}</a></td></tr>
      ${phone ? `<tr><td style="padding:5px 0;color:#666;vertical-align:top">Telefon</td><td style="padding:5px 0">${esc(phone)}</td></tr>` : ""}
      ${address ? `<tr><td style="padding:5px 0;color:#666;vertical-align:top">Lieferadresse</td>
          <td style="padding:5px 0;line-height:1.6">${esc(address.line1)}${address.line2 ? `<br>${esc(address.line2)}` : ""}<br>${esc(address.postcode)} ${esc(address.city)}<br>${esc(address.country)}</td></tr>` : ""}
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Betrag</td>
          <td style="padding:5px 0;font-size:18px;font-weight:800;color:#1C1914">&euro;${esc(total)}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Zeitpunkt</td>
          <td style="padding:5px 0">${now}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Stripe PI</td>
          <td style="padding:5px 0;font-family:monospace;font-size:12px;color:#555">${esc(intentId)}</td></tr>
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
        <td style="padding-top:12px;text-align:right;font-size:18px;font-weight:800;color:#1C1914">&euro;${esc(total)}</td>
      </tr>
    </table>
  </div>

  <div style="background:#1C1914;padding:18px 32px">
    <a href="mailto:${esc(buyerEmail)}" style="color:#c8f030;font-size:12px;letter-spacing:0.15em;text-decoration:none;text-transform:uppercase">
      &rarr; Käufer antworten
    </a>
  </div>

</div>`;
}

/* ── Brevo sender ─────────────────────────────────────────────────────── */

async function sendBrevoEmail(opts: {
  to: { email: string; name?: string };
  subject: string;
  html: string;
}) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("[webhook] BREVO_API_KEY not set — skipping email to", opts.to.email);
    return;
  }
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
    const body = await res.json().catch(() => ({}));
    console.error("[webhook] Brevo error sending to", opts.to.email, res.status, JSON.stringify(body));
  } else {
    console.log("[webhook] Email sent to", opts.to.email);
  }
}

/* ── Supabase: mark abandoned cart as recovered ───────────────────────── */

async function markCartRecovered(email: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key || !email) return;

  const res = await fetch(
    `${url}/rest/v1/abandoned_carts?email=eq.${encodeURIComponent(email)}&recovered=eq.false`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        Authorization: `Bearer ${key}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        recovered: true,
        recovered_at: new Date().toISOString(),
      }),
    }
  );

  if (res.ok) {
    console.log("[webhook] Abandoned cart marked recovered for:", email);
  } else {
    console.error("[webhook] Failed to mark cart recovered:", res.status);
  }
}

/* ── Brevo: add buyer to customers list after purchase ────────────────── */

async function addToBrevoCustomersList(email: string, name: string) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || !email) return;

  const [firstName, ...rest] = name.trim().split(" ");
  const lastName = rest.join(" ");

  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      email,
      updateEnabled: true,
      listIds: [5],
      attributes: {
        ...(firstName ? { FIRSTNAME: firstName } : {}),
        ...(lastName  ? { LASTNAME:  lastName  } : {}),
      },
    }),
  });

  if (res.ok) {
    console.log("[webhook] Brevo: customer added to list #5:", email);
  } else {
    console.error("[webhook] Brevo customer list error", res.status);
  }
}

/* ── Brevo: move buyer from newsletter prospects to customers ─────────── */

async function removeFromBrevoNewsletterList(email: string) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || !email) return;

  const res = await fetch("https://api.brevo.com/v3/contacts/lists/6/contacts/remove", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ emails: [email] }),
  });

  if (res.ok) {
    console.log("[webhook] Brevo: buyer removed from newsletter list #6:", email);
  }
}

/* ── Brevo: remove contact from Abandoned Cart list after purchase ────── */

async function removeFromBrevoAbandonedList(email: string) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || !email) return;
  const listId = parseInt(process.env.BREVO_ABANDONED_CART_LIST_ID ?? "12", 10);

  const res = await fetch(`https://api.brevo.com/v3/contacts/lists/${listId}/contacts/remove`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ emails: [email] }),
  });

  if (res.ok) {
    console.log(`[webhook] Brevo: ${email} removed from abandoned cart list`);
  } else {
    console.error("[webhook] Brevo list remove error", res.status);
  }
}

/* ── Supabase: idempotency guard (Stripe retries webhooks on timeout/non-2xx) ── */

async function isAlreadyFulfilled(intentId: string): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return false; // can't check — fail open, same as before this guard existed

  const res = await fetch(
    `${url}/rest/v1/orders?stripe_payment_intent_id=eq.${encodeURIComponent(intentId)}&select=id&limit=1`,
    { headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store" }
  );
  if (!res.ok) return false;
  const rows = (await res.json()) as unknown[];
  return rows.length > 0;
}

/* ── Email template: payment failure alert (shop owner only) ─────────── */

function paymentFailedEmailHtml(
  customerEmail: string,
  customerName: string,
  amount: string,
  currency: string,
  reason: string,
  intentId: string,
  wooOrderId?: string
): string {
  const now = new Date().toLocaleString("de-DE", {
    timeZone: "Europe/Berlin",
    dateStyle: "short",
    timeStyle: "short",
  });

  return `<div style="font-family:-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto">
  <div style="background:#8B3A3A;padding:22px 32px">
    <p style="margin:0 0 6px;color:#f5cfcf;font-size:11px;letter-spacing:0.3em;text-transform:uppercase">Blazed Outfitters</p>
    <h1 style="margin:0;color:#fff;font-size:18px;font-weight:700">⚠️ Zahlung fehlgeschlagen</h1>
  </div>
  <div style="background:#f9f9f9;padding:28px 32px">
    <table cellpadding="0" cellspacing="0" style="width:100%;font-size:13px">
      <tr><td style="padding:5px 0;color:#666;width:130px;vertical-align:top">Käufer</td>
          <td style="padding:5px 0;font-weight:600">${esc(customerName || "—")}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">E-Mail</td>
          <td style="padding:5px 0"><a href="mailto:${esc(customerEmail)}" style="color:#4A6B52">${esc(customerEmail || "—")}</a></td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Betrag</td>
          <td style="padding:5px 0;font-size:16px;font-weight:800;color:#1C1914">${esc(amount)} ${esc(currency.toUpperCase())}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Grund</td>
          <td style="padding:5px 0">${esc(reason)}</td></tr>
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Zeitpunkt</td>
          <td style="padding:5px 0">${now}</td></tr>
      ${wooOrderId ? `<tr><td style="padding:5px 0;color:#666;vertical-align:top">WooCommerce-Order</td><td style="padding:5px 0">#${esc(wooOrderId)} (Status: failed)</td></tr>` : ""}
      <tr><td style="padding:5px 0;color:#666;vertical-align:top">Stripe PI</td>
          <td style="padding:5px 0;font-family:monospace;font-size:12px;color:#555">${esc(intentId)}</td></tr>
    </table>
    <p style="margin:18px 0 0;font-size:12px;color:#888;line-height:1.6">
      Kein Lagerbestand wurde reserviert, keine Bestellung wurde abgeschlossen. Der Kunde konnte
      es i.d.R. selbst erneut versuchen — falls nicht, ggf. proaktiv per E-Mail nachfassen.
    </p>
  </div>
</div>`;
}

/* ── Supabase order creation ──────────────────────────────────────────── */

async function createSupabaseOrder(
  email: string,
  name: string,
  items: SbItem[],
  total: string,
  intentId: string,
  address?: BillingAddress
) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.warn("[webhook] Supabase not configured — skipping order creation");
    return;
  }

  const res = await fetch(`${url}/rest/v1/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      venture: "blazed_outfitters",
      customer_email: email,
      customer_name: name || null,
      shipping_address: address ?? null,
      items,
      total: parseFloat(total),
      currency: "EUR",
      status: "paid",
      stripe_payment_intent_id: intentId,
      source: "founder_os",
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("[webhook] Supabase order insert failed:", res.status, body);
  } else {
    console.log(`[webhook] Supabase order created — PI: ${intentId}`);
  }
}

/* ── Webhook handler ──────────────────────────────────────────────────── */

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
    const wooOrderId    = intent.metadata?.woo_order_id;
    const sbItemsRaw    = intent.metadata?.sb_items;
    const customerEmail = intent.receipt_email ?? intent.metadata?.customer_email ?? "";
    const customerName  = intent.metadata?.customer_name ?? "";
    const customerPhone = intent.metadata?.customer_phone ?? "";

    let billingAddress: BillingAddress | undefined;
    try {
      if (intent.metadata?.billing_address) {
        billingAddress = JSON.parse(intent.metadata.billing_address) as BillingAddress;
      }
    } catch {
      console.warn("[webhook] Could not parse billing_address metadata");
    }

    /* ── 1. Fulfil Supabase / Founder OS items ── */
    if (sbItemsRaw) {
      let sbItems: SbItem[] = [];
      try {
        sbItems = JSON.parse(sbItemsRaw) as SbItem[];
      } catch {
        console.error("[webhook] Failed to parse sb_items JSON:", sbItemsRaw);
      }

      if (sbItems.length > 0 && customerEmail) {
        // Guard against Stripe re-delivering the same event (retries on
        // timeout/non-2xx) — without this, a retry would double-charge
        // the Founder OS stock decrement and send duplicate emails.
        // Only skips the Supabase fulfilment block; the WooCommerce order
        // status update below must still run every time (it's idempotent).
        const alreadyFulfilled = await isAlreadyFulfilled(intent.id);
        if (alreadyFulfilled) {
          console.log(`[webhook] PI ${intent.id} already fulfilled — skipping duplicate Supabase fulfilment`);
        } else {
        const sbTotal = euroTotal(sbItems);

        // Fire all tasks in parallel; never let one failure abort the others
        const results = await Promise.allSettled([
          sendBrevoEmail({
            to: { email: customerEmail, name: customerName || undefined },
            subject: "Deine Blazed Outfitters Bestellung ✓",
            html: customerEmailHtml(customerName, sbItems, sbTotal),
          }),
          sendBrevoEmail({
            to: { email: "info@blazedoutfitters.com", name: "Blazed Outfitters" },
            subject: `Neue Bestellung — ${customerName || customerEmail} — €${sbTotal}`,
            html: internalEmailHtml(customerEmail, customerName, sbItems, sbTotal, intent.id, billingAddress, customerPhone),
          }),
          createSupabaseOrder(customerEmail, customerName, sbItems, sbTotal, intent.id, billingAddress),
          markCartRecovered(customerEmail),
          removeFromBrevoAbandonedList(customerEmail),
          addToBrevoCustomersList(customerEmail, customerName),
          removeFromBrevoNewsletterList(customerEmail),
          // Stock must actually succeed/log — not just fire-and-forget silently,
          // but it also must not block the other fulfilment tasks above.
          decrementStock(
            sbItems
              .filter((i) => i.slug)
              .map((i) => ({ slug: i.slug!, size: i.size ?? "", quantity: i.qty }))
          ),
        ]);

        results.forEach((r, i) => {
          if (r.status === "rejected") {
            console.error(`[webhook] Fulfillment task ${i} failed:`, r.reason);
          }
        });
        }
      }
    }

    /* ── 2. Update WooCommerce order status ── */
    if (wooOrderId) {
      const wooUrl    = process.env.WOOCOMMERCE_URL;
      const wooKey    = process.env.WOOCOMMERCE_KEY;
      const wooSecret = process.env.WOOCOMMERCE_SECRET;

      if (!wooUrl || !wooKey || !wooSecret) {
        console.error("[webhook] WooCommerce env vars missing");
        return NextResponse.json({ error: "WooCommerce not configured" }, { status: 500 });
      }

      const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
      const res  = await fetch(`${wooUrl}/wp-json/wc/v3/orders/${wooOrderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: auth },
        body: JSON.stringify({ status: "processing", transaction_id: intent.id }),
        cache: "no-store",
      });

      if (!res.ok) {
        console.error("[webhook] Failed to update WooCommerce order", wooOrderId, res.status, await res.text());
        return NextResponse.json({ error: "WooCommerce update failed" }, { status: 502 });
      }

      console.log(`[webhook] WooCommerce order ${wooOrderId} → processing (PI: ${intent.id})`);
    }

    if (!wooOrderId && !sbItemsRaw) {
      console.warn("[webhook] payment_intent.succeeded — no woo_order_id or sb_items in metadata, PI:", intent.id);
    }
  }

  /* ── payment_intent.payment_failed ──────────────────────────────────────
   * Without this, a failed payment is completely invisible: WooCommerce
   * orders stay stuck on "pending" forever and nobody — customer or shop
   * owner — is told anything went wrong. This only alerts the shop owner
   * (customers already see an inline error on the checkout page and can
   * retry immediately, see app/checkout/page.tsx PaymentForm error state).
   */
  if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const wooOrderId    = intent.metadata?.woo_order_id;
    const customerEmail = intent.receipt_email ?? intent.metadata?.customer_email ?? "";
    const customerName  = intent.metadata?.customer_name ?? "";
    const amount        = (intent.amount / 100).toFixed(2);
    const reason         =
      intent.last_payment_error?.message ??
      intent.last_payment_error?.decline_code ??
      "Unbekannter Grund";

    console.warn(`[webhook] Payment failed — PI: ${intent.id}, reason: ${reason}`);

    // Mark the WooCommerce order as failed so it doesn't sit on "pending"
    // forever looking like an abandoned/unfinished checkout.
    if (wooOrderId) {
      const wooUrl    = process.env.WOOCOMMERCE_URL;
      const wooKey    = process.env.WOOCOMMERCE_KEY;
      const wooSecret = process.env.WOOCOMMERCE_SECRET;

      if (wooUrl && wooKey && wooSecret) {
        const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
        const res  = await fetch(`${wooUrl}/wp-json/wc/v3/orders/${wooOrderId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: auth },
          body: JSON.stringify({ status: "failed" }),
          cache: "no-store",
        });
        if (!res.ok) {
          console.error("[webhook] Failed to mark WooCommerce order as failed", wooOrderId, res.status);
        }
      }
    }

    // Alert the shop owner — this is the whole point of this handler.
    await sendBrevoEmail({
      to: { email: "info@blazedoutfitters.com", name: "Blazed Outfitters" },
      subject: `⚠️ Zahlung fehlgeschlagen — ${customerName || customerEmail || "Unbekannt"} — €${amount}`,
      html: paymentFailedEmailHtml(customerEmail, customerName, amount, intent.currency, reason, intent.id, wooOrderId),
    }).catch((err) => console.error("[webhook] Failed to send payment-failed alert:", err));

    return NextResponse.json({ received: true });
  }

  return NextResponse.json({ received: true });
}
