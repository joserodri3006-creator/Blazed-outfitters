import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { affiliateById } from "@/lib/affiliate/service";
import { adminDirectAffiliateCopyEmail, adminDirectAffiliateEmail, sendBrevoEmail } from "@/lib/affiliate/email";

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json() as { affiliateId?: string; subject?: string; message?: string };
  const affiliateId = String(body.affiliateId ?? "");
  const subject = String(body.subject ?? "").trim().slice(0, 140);
  const message = String(body.message ?? "").trim().slice(0, 4000);

  if (!affiliateId || !subject || !message) {
    return NextResponse.json({ error: "Affiliate, Betreff und Nachricht sind erforderlich." }, { status: 400 });
  }

  const affiliate = await affiliateById(affiliateId);
  if (!affiliate) return NextResponse.json({ error: "Affiliate nicht gefunden." }, { status: 404 });

  await sendBrevoEmail({
    to: [{ email: affiliate.email, name: affiliate.display_name }],
    subject,
    htmlContent: adminDirectAffiliateEmail(affiliate, { subject, message }),
  });

  const adminEmail = process.env.AFFILIATE_ADMIN_EMAIL;
  if (adminEmail) {
    await sendBrevoEmail({
      to: [{ email: adminEmail, name: "Blazed Affiliate Team" }],
      subject: `Gesendet an Affiliate: ${subject}`,
      htmlContent: adminDirectAffiliateCopyEmail(affiliate, { subject, message }),
    });
  }

  return NextResponse.json({ ok: true });
}
