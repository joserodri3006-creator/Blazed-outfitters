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
  if (!apiKey) {
    console.warn("BREVO_API_KEY not set — skipping email");
    return;
  }

  const senderEmail = process.env.BREVO_SENDER_EMAIL ?? "info@blazedoutfitters.com";

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <div style="background:#0a0a0f;padding:24px 32px;margin-bottom:0">
        <p style="color:#c8f030;font-size:11px;letter-spacing:0.3em;text-transform:uppercase;margin:0">Blazed Outfitters</p>
        <h1 style="color:#f5f0e8;font-size:22px;margin:8px 0 0">Neue Partneranfrage</h1>
      </div>
      <div style="background:#f5f0e8;padding:32px">
        <table style="border-collapse:collapse;width:100%;font-size:14px;color:#1a1a1a">
          <tr style="border-bottom:1px solid #ddd">
            <td style="padding:10px 12px;font-weight:bold;width:35%;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Interesse</td>
            <td style="padding:10px 12px;font-weight:600">${payload.interesse}</td>
          </tr>
          <tr style="border-bottom:1px solid #ddd">
            <td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Name</td>
            <td style="padding:10px 12px">${payload.name}</td>
          </tr>
          ${payload.company ? `<tr style="border-bottom:1px solid #ddd"><td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Firma / Projekt</td><td style="padding:10px 12px">${payload.company}</td></tr>` : ""}
          <tr style="border-bottom:1px solid #ddd">
            <td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">E-Mail</td>
            <td style="padding:10px 12px"><a href="mailto:${payload.email}" style="color:#4A6B52">${payload.email}</a></td>
          </tr>
          ${payload.phone ? `<tr style="border-bottom:1px solid #ddd"><td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Telefon</td><td style="padding:10px 12px">${payload.phone}</td></tr>` : ""}
          ${payload.menge ? `<tr style="border-bottom:1px solid #ddd"><td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em">Geschätzte Menge</td><td style="padding:10px 12px">${payload.menge}</td></tr>` : ""}
          ${payload.message ? `<tr><td style="padding:10px 12px;font-weight:bold;color:#666;font-size:11px;text-transform:uppercase;letter-spacing:0.1em;vertical-align:top">Nachricht</td><td style="padding:10px 12px">${payload.message}</td></tr>` : ""}
        </table>
        <div style="margin-top:24px;padding-top:16px;border-top:1px solid #ddd">
          <a href="mailto:${payload.email}" style="display:inline-block;background:#0a0a0f;color:#f5f0e8;padding:12px 24px;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;text-decoration:none">
            Direkt antworten →
          </a>
        </div>
      </div>
    </div>
  `;

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": apiKey },
    body: JSON.stringify({
      sender: { name: "Blazed Outfitters Website", email: senderEmail },
      to: [{ email: "info@blazedoutfitters.com", name: "Blazed Outfitters" }],
      replyTo: { email: payload.email, name: payload.name },
      subject: `Partneranfrage: ${payload.name} — ${payload.interesse}`,
      htmlContent: html,
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    console.error("Brevo transactional error:", res.status, JSON.stringify(body));
  }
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

  const res = await fetch(`${supabaseUrl}/rest/v1/leads`, {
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
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("Supabase lead error:", res.status, body);
  }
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
