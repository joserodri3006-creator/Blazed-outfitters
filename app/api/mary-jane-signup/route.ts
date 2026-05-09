import { NextRequest, NextResponse } from "next/server";

const CODE = process.env.MARY_JANE_CODE ?? "MARY26";

export async function POST(request: NextRequest) {
  let email: string;
  try {
    ({ email } = await request.json());
  } catch {
    return NextResponse.json({ error: "Ungültige Anfrage" }, { status: 400 });
  }

  if (!email || typeof email !== "string" || !email.includes("@")) {
    return NextResponse.json({ error: "Ungültige E-Mail" }, { status: 400 });
  }

  const apiKey      = process.env.BREVO_API_KEY;
  const listId      = Number(process.env.BREVO_MARY_JANE_LIST_ID);
  const senderEmail = process.env.BREVO_SENDER_EMAIL ?? "hello@blazedoutfitters.com";
  const senderName  = process.env.BREVO_SENDER_NAME  ?? "Blazed Outfitters";

  if (apiKey && listId) {
    // Add contact to Mary Jane list
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
    }).catch(() => null);

    // Send transactional email with code
    const html = `
<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f5f3ef;font-family:sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f3ef;padding:40px 20px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#1C1914;max-width:560px;width:100%">
        <tr><td style="padding:40px 40px 32px">
          <p style="margin:0 0 8px;font-size:10px;letter-spacing:0.3em;text-transform:uppercase;color:#c8f030">
            Blazed Outfitters · Mary Jane Berlin 2026
          </p>
          <h1 style="margin:0 0 24px;font-size:28px;color:#EDE8DF;line-height:1.2">
            Dein Code ist da.
          </h1>
          <div style="background:rgba(200,240,48,0.08);border:1px solid rgba(200,240,48,0.3);padding:24px;text-align:center;margin-bottom:28px">
            <p style="margin:0 0 8px;font-size:9px;letter-spacing:0.25em;text-transform:uppercase;color:rgba(237,232,223,0.45)">
              Dein 15% Rabattcode
            </p>
            <p style="margin:0;font-size:36px;font-weight:800;color:#c8f030;letter-spacing:0.12em">${CODE}</p>
          </div>
          <p style="margin:0 0 6px;font-size:13px;color:rgba(237,232,223,0.7);line-height:1.6">
            ✔ Gültig im Online-Shop — 30 Tage ab heute
          </p>
          <p style="margin:0 0 28px;font-size:13px;color:rgba(237,232,223,0.7);line-height:1.6">
            🎁 Gratis-Überraschung beim Besuch am Stand E36, Halle Nord
          </p>
          <p style="margin:0;font-size:11px;color:rgba(237,232,223,0.35);line-height:1.6">
            Messe Berlin · 11.–14. Juni 2026 · Eingang Nord
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({
        sender:      { name: senderName, email: senderEmail },
        to:          [{ email }],
        subject:     `Dein 15%-Code für die Mary Jane Berlin 2026 🎁`,
        htmlContent: html,
      }),
    }).catch(() => null);
  }

  return NextResponse.json({ ok: true, code: CODE });
}
