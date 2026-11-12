import { NextRequest, NextResponse } from "next/server";

function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function saveLead(email: string, firstName: string) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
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
      name: firstName || "Highnachtsmarkt-Gewinnspiel",
      email,
      source: "zusammenarbeit",
      status: "neu",
      notes: "Kampagne: Highnachtsmarkt-Gewinnspiel 2026 | Gewinn: ein Ticket gültig am 5. und 6. Dezember plus Blazed T-Shirt.",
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
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Highnachtsmarkt giveaway error:", error);
    return NextResponse.json({ error: "Die Teilnahme konnte gerade nicht gespeichert werden." }, { status: 500 });
  }
}
