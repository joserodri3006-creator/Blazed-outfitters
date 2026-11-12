import { NextRequest, NextResponse } from "next/server";

function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function saveLead(email: string, firstName: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Lead-Speicher nicht konfiguriert");

  const res = await fetch(`${url}/rest/v1/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      venture: "blazed_outfitters",
      first_name: firstName || "Highnachtsmarkt",
      last_name: "Gewinnspiel",
      email,
      company_name: null,
      source: "website",
      status: "neu",
      notes: "Kampagne: Highnachtsmarkt-Gewinnspiel 2026 | Gewinn: ein Ticket für den 5. oder 6. Dezember plus Blazed T-Shirt.",
    }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    if (!detail.toLowerCase().includes("duplicate")) throw new Error("Lead konnte nicht gespeichert werden");
  }
}

async function addNewsletterContact(email: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !listId) return;
  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
  });
  if (!res.ok && res.status !== 204) {
    console.error("Highnachtsmarkt Brevo error:", res.status, await res.text().catch(() => ""));
  }
}

async function sendConfirmationEmail(email: string, firstName: string) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.warn("Highnachtsmarkt confirmation email skipped: BREVO_API_KEY missing");
    return;
  }
  const senderEmail = process.env.BREVO_SENDER_EMAIL ?? "hello@blazedoutfitters.com";
  const senderName = process.env.BREVO_SENDER_NAME ?? "Blazed Outfitters";
  const greeting = firstName ? `Hi ${firstName},` : "Hi,";
  const html = `<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f3ee;font-family:Arial,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ee;padding:32px 16px">
<tr><td align="center"><table width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;background:#1c1914">
<tr><td style="padding:36px 32px 34px">
<p style="margin:0 0 10px;color:#c8f030;font-size:10px;letter-spacing:3px;text-transform:uppercase">Blazed Outfitters</p>
<h1 style="margin:0 0 22px;color:#ede8df;font-size:30px;line-height:1.15">Deine Teilnahme ist gespeichert.</h1>
<p style="margin:0 0 22px;color:rgba(237,232,223,.75);font-size:15px;line-height:1.65">${greeting}</p>
<p style="margin:0 0 24px;color:rgba(237,232,223,.75);font-size:15px;line-height:1.65">Du bist beim Highnachtsmarkt Gewinnspiel dabei. Zu gewinnen gibt es ein Ticket für den 5. oder 6. Dezember und das Blazed T-Shirt aus der Christmas Edition.</p>
<div style="margin:0 0 24px;padding:20px;text-align:center;border:1px solid rgba(200,240,48,.35);background:rgba(200,240,48,.08)">
<p style="margin:0;color:#c8f030;font-size:11px;letter-spacing:2px;text-transform:uppercase">Teilnahmeschluss</p>
<p style="margin:8px 0 0;color:#ede8df;font-size:24px;font-weight:700">28. November</p>
</div>
<p style="margin:0;color:rgba(237,232,223,.48);font-size:12px;line-height:1.6">Die Auslosung findet am 29. November statt. Wir melden uns per E-Mail, falls du gewinnst.</p>
</td></tr></table></td></tr></table>
</body></html>`;
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({ sender: { name: senderName, email: senderEmail }, to: [{ email }], subject: "Deine Teilnahme am Highnachtsmarkt Gewinnspiel", htmlContent: html }),
  });
  if (!response.ok) console.error("Highnachtsmarkt confirmation error:", response.status, await response.text().catch(() => ""));
}

export async function POST(request: NextRequest) {
  let body: { firstName?: unknown; email?: unknown; termsAccepted?: unknown; newsletterOptIn?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });
  if (!isEmail(body.email)) return NextResponse.json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, { status: 400 });
  if (body.termsAccepted !== true) return NextResponse.json({ error: "Bitte akzeptiere die Teilnahmebedingungen." }, { status: 400 });

  const email = body.email.trim().toLowerCase();
  const firstName = typeof body.firstName === "string" ? body.firstName.trim().slice(0, 80) : "";
  try {
    await saveLead(email, firstName);
    if (body.newsletterOptIn === true) await addNewsletterContact(email);
    await sendConfirmationEmail(email, firstName);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Highnachtsmarkt giveaway error:", error);
    return NextResponse.json({ error: "Die Teilnahme konnte gerade nicht gespeichert werden." }, { status: 500 });
  }
}
