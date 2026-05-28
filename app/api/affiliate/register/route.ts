import { NextRequest, NextResponse } from "next/server";
import { registerAffiliate } from "@/lib/affiliate/service";
import { sendBrevoEmail } from "@/lib/affiliate/email";

function requiredString(body: Record<string, unknown>, key: string) {
  const value = String(body[key] ?? "").trim();
  if (!value) throw new Error(`${key} is required`);
  return value;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as Record<string, unknown>;
    if (body.acceptTerms !== true || body.acceptPrivacy !== true) {
      return NextResponse.json({ error: "Affiliate-Bedingungen und Datenschutz muessen akzeptiert werden." }, { status: 400 });
    }

    const affiliate = await registerAffiliate({
      firstName: requiredString(body, "firstName"),
      lastName: requiredString(body, "lastName"),
      email: requiredString(body, "email"),
      password: requiredString(body, "password"),
      displayName: requiredString(body, "displayName"),
      mainChannel: requiredString(body, "mainChannel"),
      socialUrl: String(body.socialUrl ?? "").trim() || undefined,
      websiteUrl: String(body.websiteUrl ?? "").trim() || undefined,
      targetAudience: requiredString(body, "targetAudience"),
      country: requiredString(body, "country"),
      phone: String(body.phone ?? "").trim() || undefined,
      vatId: String(body.vatId ?? "").trim() || undefined,
      payoutEmail: String(body.payoutEmail ?? "").trim() || undefined,
      iban: String(body.iban ?? "").trim() || undefined,
      notes: String(body.notes ?? "").trim() || undefined,
      referrerSlug: String(body.referrerSlug ?? "").trim() || undefined,
    });

    await Promise.allSettled([
      sendBrevoEmail({
        to: [{ email: affiliate.email, name: affiliate.display_name }],
        subject: "Deine Blazed Affiliate-Bewerbung ist eingegangen",
        htmlContent: `<p>Hey ${affiliate.first_name},</p><p>deine Bewerbung ist eingegangen. Wir pruefen sie und melden uns bei dir.</p>`,
      }),
      process.env.AFFILIATE_ADMIN_EMAIL
        ? sendBrevoEmail({
            to: [{ email: process.env.AFFILIATE_ADMIN_EMAIL }],
            subject: "Neue Affiliate-Bewerbung",
            htmlContent: `<p>${affiliate.display_name} (${affiliate.email}) hat sich beworben.</p>`,
          })
        : Promise.resolve(),
    ]);

    return NextResponse.json({ ok: true, affiliate: { id: affiliate.id, status: affiliate.status, slug: affiliate.slug } }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Registration failed";
    const status = /duplicate|unique/i.test(message) ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
