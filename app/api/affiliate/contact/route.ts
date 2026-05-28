import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId } from "@/lib/affiliate/service";
import { adminAffiliateContactEmail, affiliateContactReceiptEmail, sendBrevoEmail } from "@/lib/affiliate/email";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) return NextResponse.json({ error: "Affiliate profile not found" }, { status: 404 });

  const body = await request.json() as { category?: string; subject?: string; message?: string };
  const category = String(body.category ?? "Allgemein").trim().slice(0, 80);
  const subject = String(body.subject ?? "").trim().slice(0, 140);
  const message = String(body.message ?? "").trim().slice(0, 4000);

  if (!subject || !message) {
    return NextResponse.json({ error: "Bitte Betreff und Nachricht ausfüllen." }, { status: 400 });
  }

  const adminEmail = process.env.AFFILIATE_ADMIN_EMAIL;
  if (adminEmail) {
    await sendBrevoEmail({
      to: [{ email: adminEmail, name: "Blazed Affiliate Team" }],
      subject: `Affiliate Kontakt: ${subject}`,
      htmlContent: adminAffiliateContactEmail(affiliate, { category, subject, message }),
    });
  }

  await sendBrevoEmail({
    to: [{ email: affiliate.email, name: affiliate.display_name }],
    subject: "Wir haben deine Nachricht erhalten",
    htmlContent: affiliateContactReceiptEmail(affiliate, subject),
  });

  return NextResponse.json({ ok: true });
}
