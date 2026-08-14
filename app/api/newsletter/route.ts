import { NextRequest, NextResponse } from "next/server";
import { brandedEmailLayout, sendBrevoEmail } from "@/lib/affiliate/email";
import { escapeHtml } from "@/lib/affiliate/utils";

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseListId(value: string | undefined) {
  if (!value) return null;
  const listId = Number(value);
  return Number.isInteger(listId) && listId > 0 ? listId : null;
}

async function subscribeToBrevo(email: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const listId = parseListId(process.env.BREVO_LIST_ID);

  if (!apiKey || !listId) {
    console.error("[newsletter] Brevo contact sync is not configured");
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      email,
      listIds: [listId],
      updateEnabled: true,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error("[newsletter] Brevo contact sync failed:", res.status, body);
    return NextResponse.json({ error: "Failed to subscribe" }, { status: 500 });
  }

  return null;
}

function newsletterAdminEmail(email: string) {
  return brandedEmailLayout({
    eyebrow: "Newsletter",
    title: "Neue Anmeldung.",
    intro: "Eine neue E-Mail-Adresse hat sich fuer den Blazed Outfitters Newsletter angemeldet.",
    body: `
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;">
        E-Mail: <strong style="color:#1C1914;">${escapeHtml(email)}</strong>
      </p>
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;">
        Der Kontakt wurde in Brevo angelegt oder aktualisiert und der konfigurierten Newsletter-Liste hinzugefuegt.
      </p>
    `,
  });
}

export async function POST(req: NextRequest) {
  const { email, consent } = await req.json();
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (!isValidEmail(normalizedEmail)) {
    return NextResponse.json({ error: "Bitte gib eine gueltige E-Mail-Adresse ein." }, { status: 400 });
  }

  if (consent !== true) {
    return NextResponse.json({ error: "Bitte bestaetige die Newsletter-Anmeldung." }, { status: 400 });
  }

  const subscriptionError = await subscribeToBrevo(normalizedEmail);
  if (subscriptionError) return subscriptionError;

  const adminEmail = process.env.AFFILIATE_ADMIN_EMAIL ?? process.env.BREVO_SENDER_EMAIL;
  if (adminEmail) {
    const result = await Promise.allSettled([
      sendBrevoEmail({
        to: [{ email: adminEmail, name: "Blazed Outfitters" }],
        subject: "Neue Newsletter-Anmeldung",
        htmlContent: newsletterAdminEmail(normalizedEmail),
      }),
    ]);
    const rejected = result.find((entry) => entry.status === "rejected");
    if (rejected) {
      console.error("[newsletter] Admin notification failed:", rejected.reason);
    }
  }

  return NextResponse.json({ ok: true });
}
