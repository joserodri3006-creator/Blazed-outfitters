import { NextRequest, NextResponse } from "next/server";

const START_AT = Date.UTC(2026, 11, 4, 23, 0, 0);
const END_AT = Date.UTC(2026, 11, 31, 22, 59, 59);
const SOURCE_VALUES = new Set(["Highnachtsmarkt", "Instagram", "Website"]);

function isEmail(value: unknown): value is string { return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); }
function nowAllowed() { const now = Date.now(); return now >= START_AT && now <= END_AT; }
function cleanSource(value: unknown) { return typeof value === "string" && SOURCE_VALUES.has(value) ? value : "Website"; }

async function saveEntry(email: string, firstName: string, source: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Teilnahme-Speicher nicht konfiguriert");
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const duplicate = await fetch(`${url}/rest/v1/leads?venture=eq.blazed_outfitters&email=eq.${encodeURIComponent(email)}&select=id&limit=1`, { headers, cache: "no-store" });
  if (!duplicate.ok) throw new Error("Teilnahme konnte nicht geprüft werden");
  if ((await duplicate.json()).length > 0) return false;
  const response = await fetch(`${url}/rest/v1/leads`, { method: "POST", headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ venture: "blazed_outfitters", first_name: `G27 - ${firstName}`, last_name: "Gewinnspiel 2027", company_name: "G27 - Blazed Outfit 2027", email, source: "website", status: "neu", notes: `Kampagne: G27 - Blazed Outfitters Gewinnspiel 2027 | Quelle: ${source} | Gewinn: Full Blazed Outfit oder 25 € Gutschein | Zeitraum: 05.12.2026 bis 31.12.2026 23:59 Uhr | Teilnahme kostenlos und einkaufsunabhängig.` }) });
  if (!response.ok) throw new Error("Teilnahme konnte nicht gespeichert werden");
  return true;
}

async function addNewsletterContact(email: string) {
  const apiKey = process.env.BREVO_API_KEY; const listId = Number(process.env.BREVO_LIST_ID);
  if (!apiKey || !listId) return;
  const response = await fetch("https://api.brevo.com/v3/contacts", { method: "POST", headers: { "Content-Type": "application/json", "api-key": apiKey }, body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }) });
  if (!response.ok && response.status !== 204) console.error("G27 Brevo error:", response.status, await response.text().catch(() => ""));
}

async function sendConfirmation(email: string, firstName: string) {
  const apiKey = process.env.BREVO_API_KEY; if (!apiKey) { console.warn("G27 confirmation skipped: BREVO_API_KEY missing"); return; }
  const senderEmail = process.env.BREVO_SENDER_EMAIL ?? "hello@blazedoutfitters.com"; const senderName = process.env.BREVO_SENDER_NAME ?? "Blazed Outfitters";
  const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f4f1e9;font-family:Arial,sans-serif"><table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px"><tr><td align="center"><table width="560" style="max-width:560px;background:#0b0b0b;color:#f4f1e9"><tr><td style="padding:36px 32px"><p style="color:#c8f030;font-size:11px;letter-spacing:3px;text-transform:uppercase">Blazed Outfitters · G27</p><h1 style="font-size:30px;line-height:1.1">Deine Teilnahme ist gespeichert.</h1><p style="color:#d8d5cd;font-size:15px;line-height:1.65">Hi ${firstName}, danke für deine Teilnahme am Gewinnspiel <strong>WIN YOUR BLAZED OUTFIT 2027</strong>.</p><p style="color:#d8d5cd;font-size:15px;line-height:1.65">Zu gewinnen gibt es ein Full Blazed Outfit oder einen 25 € Gutschein. Die Auslosung findet am 01.01.2027 statt.</p><div style="margin-top:24px;padding:18px;border:1px solid rgba(200,240,48,.4);text-align:center"><strong style="color:#c8f030">New Year. New Fit. Stay Blazed.</strong></div></td></tr></table></td></tr></table></body></html>`;
  const response = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "Content-Type": "application/json", "api-key": apiKey }, body: JSON.stringify({ sender: { name: senderName, email: senderEmail }, to: [{ email, name: firstName }], subject: "Deine Teilnahme am Blazed Outfitters Gewinnspiel 2027", htmlContent: html }) });
  if (!response.ok) console.error("G27 confirmation error:", response.status, await response.text().catch(() => ""));
}

export async function POST(request: NextRequest) {
  let body: { firstName?: unknown; email?: unknown; termsAccepted?: unknown; newsletterOptIn?: unknown; source?: unknown };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 }); }
  if (!nowAllowed()) return NextResponse.json({ error: "Die Teilnahme ist aktuell geschlossen." }, { status: 400 });
  if (typeof body.firstName !== "string" || body.firstName.trim().length < 2) return NextResponse.json({ error: "Bitte gib deinen Vornamen ein." }, { status: 400 });
  if (!isEmail(body.email)) return NextResponse.json({ error: "Bitte gib eine gültige E-Mail-Adresse ein." }, { status: 400 });
  if (body.termsAccepted !== true) return NextResponse.json({ error: "Bitte akzeptiere die Teilnahmebedingungen." }, { status: 400 });
  const email = body.email.trim().toLowerCase(); const firstName = body.firstName.trim().slice(0, 80); const source = cleanSource(body.source);
  try { const saved = await saveEntry(email, firstName, source); if (!saved) return NextResponse.json({ error: "Mit dieser E-Mail-Adresse wurde bereits teilgenommen." }, { status: 409 }); if (body.newsletterOptIn === true) await addNewsletterContact(email); await sendConfirmation(email, firstName); return NextResponse.json({ ok: true }); } catch (error) { console.error("G27 giveaway error:", error); return NextResponse.json({ error: "Die Teilnahme konnte gerade nicht gespeichert werden." }, { status: 500 }); }
}
