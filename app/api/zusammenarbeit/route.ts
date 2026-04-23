import { NextRequest } from "next/server";

export interface ZusammenarbeitPayload {
  interesse: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  menge?: string;
  message?: string;
}

async function sendBrevoEmail(payload: ZusammenarbeitPayload) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return;

  const html = `
    <h2>Neue Partneranfrage: ${payload.name}</h2>
    <table style="border-collapse:collapse;width:100%;font-family:sans-serif;font-size:14px">
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Interesse</td><td style="padding:8px;border:1px solid #ddd">${payload.interesse}</td></tr>
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Name</td><td style="padding:8px;border:1px solid #ddd">${payload.name}</td></tr>
      ${payload.company ? `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Firma / Projekt</td><td style="padding:8px;border:1px solid #ddd">${payload.company}</td></tr>` : ""}
      <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">E-Mail</td><td style="padding:8px;border:1px solid #ddd"><a href="mailto:${payload.email}">${payload.email}</a></td></tr>
      ${payload.phone ? `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Telefon</td><td style="padding:8px;border:1px solid #ddd">${payload.phone}</td></tr>` : ""}
      ${payload.menge ? `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Geschätzte Menge</td><td style="padding:8px;border:1px solid #ddd">${payload.menge}</td></tr>` : ""}
      ${payload.message ? `<tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Nachricht</td><td style="padding:8px;border:1px solid #ddd">${payload.message}</td></tr>` : ""}
    </table>
  `;

  await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      sender: { name: "Blazed Outfitters Website", email: "noreply@blazedoutfitters.com" },
      to: [{ email: "info@blazedoutfitters.com", name: "Blazed Outfitters" }],
      subject: `Neue Partneranfrage: ${payload.name} — ${payload.interesse}`,
      htmlContent: html,
    }),
  }).catch((err) => console.error("Brevo email error:", err));
}

async function saveSupabaseLead(payload: ZusammenarbeitPayload) {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return;

  const notes = [
    `Interesse: ${payload.interesse}`,
    payload.menge ? `Menge: ${payload.menge}` : "",
    payload.message ? `Nachricht: ${payload.message}` : "",
  ].filter(Boolean).join(" | ");

  await fetch(`${supabaseUrl}/rest/v1/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": supabaseKey,
      "Authorization": `Bearer ${supabaseKey}`,
      "Prefer": "return=minimal",
    },
    body: JSON.stringify({
      venture: "blazed_outfitters",
      name: payload.name,
      email: payload.email,
      company: payload.company ?? null,
      phone: payload.phone ?? null,
      source: "zusammenarbeit",
      status: "neu",
      notes,
    }),
  }).catch((err) => console.error("Supabase lead error:", err));
}

export async function POST(request: NextRequest) {
  let payload: ZusammenarbeitPayload;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Ungültige Anfrage" }, { status: 400 });
  }

  if (!payload.name?.trim() || !payload.email?.trim() || !payload.interesse?.trim()) {
    return Response.json({ error: "Pflichtfelder fehlen" }, { status: 400 });
  }

  await Promise.all([
    sendBrevoEmail(payload),
    saveSupabaseLead(payload),
  ]);

  return Response.json({ ok: true });
}
