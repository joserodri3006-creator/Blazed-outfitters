import { escapeHtml, publicBaseUrl } from "@/lib/affiliate/utils";
import type { AffiliateProfile } from "@/lib/affiliate/types";

interface BrevoEmail {
  to: { email: string; name?: string }[];
  subject: string;
  htmlContent: string;
}

export async function sendBrevoEmail(message: BrevoEmail) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME ?? "Blazed Outfitters";
  if (!apiKey || !senderEmail) {
    console.info("[affiliate-email] Brevo not configured, skipped:", message.subject);
    return { skipped: true };
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: senderEmail, name: senderName },
      ...message,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Brevo email failed: ${res.status} ${body}`);
  }
  return res.json();
}

export function brandedEmailLayout({
  eyebrow,
  title,
  intro,
  body,
  cta,
  secondaryCta,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  body: string;
  cta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}) {
  const ctaHtml = cta
    ? `<a href="${escapeHtml(cta.href)}" style="display:inline-block;background:#1C1914;color:#EDE8DF;text-decoration:none;padding:14px 22px;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-top:20px;">${escapeHtml(cta.label)}</a>`
    : "";
  const secondaryHtml = secondaryCta
    ? `<a href="${escapeHtml(secondaryCta.href)}" style="display:inline-block;color:#6B6358;text-decoration:underline;text-underline-offset:4px;font-size:13px;margin-left:16px;margin-top:20px;">${escapeHtml(secondaryCta.label)}</a>`
    : "";

  return `
  <div style="margin:0;padding:0;background:#EDE8DF;color:#1C1914;font-family:Jost,Arial,sans-serif;">
    <div style="max-width:680px;margin:0 auto;padding:32px 18px;">
      <div style="background:#E4DDD2;border:1px solid #D5CCC0;">
        <div style="padding:34px 34px 18px;text-align:center;border-bottom:1px solid #D5CCC0;">
          <div style="font-family:Georgia,serif;font-size:24px;letter-spacing:7px;text-transform:uppercase;color:#173832;margin:0 0 18px;">
            Blazed Outfitters
          </div>
          <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#4A6B52;">${escapeHtml(eyebrow)}</div>
        </div>
        <div style="padding:34px;">
          <h1 style="font-family:Georgia,serif;font-weight:400;font-style:italic;font-size:38px;line-height:1.05;margin:0 0 18px;color:#1C1914;">${escapeHtml(title)}</h1>
          <p style="font-size:15px;line-height:1.75;color:#6B6358;margin:0 0 22px;">${escapeHtml(intro)}</p>
          ${body}
          <div>${ctaHtml}${secondaryHtml}</div>
        </div>
        <div style="padding:20px 34px;border-top:1px solid #D5CCC0;color:#6B6358;font-size:11px;line-height:1.6;">
          Blazed Outfitters · R&amp;C Lifestyle UG (haftungsbeschränkt) · Frankfurt am Main
        </div>
      </div>
    </div>
  </div>`;
}

export function affiliateReceivedEmail(affiliate: AffiliateProfile) {
  return brandedEmailLayout({
    eyebrow: "Bewerbung erhalten",
    title: "Danke fuer deine Bewerbung.",
    intro: `Hey ${affiliate.first_name}, wir haben deine Bewerbung fuer das Blazed Partnerprogramm erhalten und pruefen dein Profil sorgfaeltig.`,
    body: `
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;">Wenn es passt, bekommst du Zugang zu deinem Affiliate-Portal, deinem persoenlichen Link und deinem Rabattcode.</p>
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;">Bis dahin kannst du gerne noch einmal in die aktuelle Kollektion schauen und ein Gefuehl dafuer bekommen, welche Pieces zu deiner Community passen.</p>
    `,
    cta: { label: "Zum Shop", href: `${publicBaseUrl()}/shop` },
    secondaryCta: { label: "Affiliate-Seite ansehen", href: `${publicBaseUrl()}/affiliates` },
  });
}

export function affiliateApprovedEmail(affiliate: AffiliateProfile, note?: string) {
  return brandedEmailLayout({
    eyebrow: "Bewerbung freigegeben",
    title: "Willkommen im Blazed Partnerprogramm.",
    intro: `Hey ${affiliate.first_name}, deine Affiliate-Bewerbung wurde freigegeben. Dein Portal ist jetzt aktiv.`,
    body: `
      ${note ? `<p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;"><strong style="color:#1C1914;">Notiz:</strong> ${escapeHtml(note)}</p>` : ""}
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;">Im Portal findest du deinen Referral-Link, deinen Rabattcode und deine Kennzahlen.</p>
    `,
    cta: { label: "Affiliate Portal öffnen", href: `${publicBaseUrl()}/affiliate/dashboard` },
  });
}

export function affiliateRejectedEmail(affiliate: AffiliateProfile, note?: string) {
  return brandedEmailLayout({
    eyebrow: "Bewerbung geprueft",
    title: "Danke fuer dein Interesse.",
    intro: `Hey ${affiliate.first_name}, danke fuer deine Bewerbung beim Blazed Partnerprogramm. Wir koennen dein Profil aktuell leider nicht freigeben.`,
    body: `
      ${note ? `<p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;"><strong style="color:#1C1914;">Notiz:</strong> ${escapeHtml(note)}</p>` : ""}
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;">Das ist keine Bewertung deiner Arbeit. Wir starten bewusst kuratiert und oeffnen das Programm Schritt fuer Schritt.</p>
    `,
    cta: { label: "Zum Shop", href: `${publicBaseUrl()}/shop` },
  });
}

export function adminApplicationEmail(affiliate: AffiliateProfile & {
  phone?: string | null;
  vat_id?: string | null;
  notes?: string | null;
}, decisionLinks: { approve: string; reject: string }) {
  const rows = [
    ["Name", `${affiliate.first_name} ${affiliate.last_name}`],
    ["Anzeigename", affiliate.display_name],
    ["E-Mail", affiliate.email],
    ["Hauptkanal", affiliate.main_channel],
    ["Social", affiliate.social_url],
    ["Website", affiliate.website_url],
    ["Zielgruppe", affiliate.target_audience],
    ["Land", affiliate.country],
    ["PayPal", affiliate.payout_email],
    ["IBAN", affiliate.iban],
    ["Bemerkung", affiliate.notes],
  ];
  const table = rows
    .filter(([, value]) => value)
    .map(([label, value]) => `
      <tr>
        <td style="padding:10px 0;color:#6B6358;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;width:150px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:10px 0;color:#1C1914;font-size:14px;line-height:1.5;">${escapeHtml(value)}</td>
      </tr>
    `).join("");

  return brandedEmailLayout({
    eyebrow: "Neue Affiliate-Bewerbung",
    title: `${affiliate.display_name} moechte Partner werden.`,
    intro: "Eine neue Bewerbung ist eingegangen. Du kannst sie nach Sichtung direkt freigeben oder ablehnen und im naechsten Schritt eine Notiz hinterlegen.",
    body: `
      <table style="border-collapse:collapse;width:100%;border-top:1px solid #D5CCC0;border-bottom:1px solid #D5CCC0;margin-top:20px;">${table}</table>
    `,
    cta: { label: "Bewerbung annehmen", href: decisionLinks.approve },
    secondaryCta: { label: "Bewerbung ablehnen", href: decisionLinks.reject },
  });
}

export function affiliateContactReceiptEmail(affiliate: AffiliateProfile, subject: string) {
  return brandedEmailLayout({
    eyebrow: "Nachricht erhalten",
    title: "Wir haben deine Nachricht bekommen.",
    intro: `Hey ${affiliate.first_name}, danke fuer deine Nachricht an das Blazed Affiliate Team.`,
    body: `
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;">Thema: <strong style="color:#1C1914;">${escapeHtml(subject)}</strong></p>
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;">Wir melden uns so schnell wie moeglich bei dir. Falls es um eine konkrete Bestellung oder Provision geht, pruefen wir die Daten direkt im Portal.</p>
    `,
    cta: { label: "Affiliate Portal öffnen", href: `${publicBaseUrl()}/affiliate/dashboard?tab=support` },
  });
}

export function adminAffiliateContactEmail(affiliate: AffiliateProfile, input: {
  category: string;
  subject: string;
  message: string;
}) {
  const rows = [
    ["Affiliate", affiliate.display_name],
    ["E-Mail", affiliate.email],
    ["Kategorie", input.category],
    ["Betreff", input.subject],
    ["Nachricht", input.message],
  ];
  const table = rows
    .map(([label, value]) => `
      <tr>
        <td style="padding:10px 0;color:#6B6358;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;width:150px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:10px 0;color:#1C1914;font-size:14px;line-height:1.5;white-space:pre-wrap;">${escapeHtml(value)}</td>
      </tr>
    `).join("");

  return brandedEmailLayout({
    eyebrow: "Affiliate Kontakt",
    title: `${affiliate.display_name} hat geschrieben.`,
    intro: "Eine Nachricht aus dem Affiliate-Portal ist eingegangen.",
    body: `<table style="border-collapse:collapse;width:100%;border-top:1px solid #D5CCC0;border-bottom:1px solid #D5CCC0;margin-top:20px;">${table}</table>`,
    cta: { label: "Affiliate Admin öffnen", href: `${publicBaseUrl()}/admin/affiliates` },
  });
}

export function adminDirectAffiliateEmail(affiliate: AffiliateProfile, input: {
  subject: string;
  message: string;
}) {
  return brandedEmailLayout({
    eyebrow: "Nachricht vom Affiliate Team",
    title: input.subject,
    intro: `Hey ${affiliate.first_name}, das Blazed Affiliate Team hat dir eine Nachricht geschickt.`,
    body: `
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;white-space:pre-wrap;">${escapeHtml(input.message)}</p>
    `,
    cta: { label: "Affiliate Portal öffnen", href: `${publicBaseUrl()}/affiliate/dashboard?tab=support` },
  });
}

export function adminDirectAffiliateCopyEmail(affiliate: AffiliateProfile, input: {
  subject: string;
  message: string;
}) {
  return brandedEmailLayout({
    eyebrow: "Affiliate Nachricht gesendet",
    title: `Nachricht an ${affiliate.display_name}`,
    intro: "Diese Nachricht wurde aus dem Affiliate Admin versendet.",
    body: `
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0 0 14px;"><strong style="color:#1C1914;">Betreff:</strong> ${escapeHtml(input.subject)}</p>
      <p style="font-size:14px;line-height:1.75;color:#6B6358;margin:0;white-space:pre-wrap;">${escapeHtml(input.message)}</p>
    `,
    cta: { label: "Affiliate Admin öffnen", href: `${publicBaseUrl()}/admin/affiliates` },
  });
}
