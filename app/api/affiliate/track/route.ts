import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { affiliateBySlug, settingNumber } from "@/lib/affiliate/service";
import { AFFILIATE_COOKIE, VISITOR_COOKIE, deviceType, hashWithSecret, randomToken } from "@/lib/affiliate/utils";

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("ref")?.trim();
  if (!slug) return NextResponse.json({ ok: false }, { status: 400 });
  const affiliate = await affiliateBySlug(slug);
  if (!affiliate) return NextResponse.json({ ok: false, ignored: true });

  const visitorId = request.cookies.get(VISITOR_COOKIE)?.value ?? randomToken(18);
  const ua = request.headers.get("user-agent") ?? "";
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const landing = request.nextUrl.searchParams.get("landing") || request.headers.get("referer") || "/";
  const campaign = request.nextUrl.searchParams.get("campaign");

  const visit = await query<{ id: string }>(
    `insert into affiliate_visits
       (affiliate_id, visitor_id, landing_url, referrer_url, ip_hash, user_agent_hash, device_type, campaign)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id`,
    [
      affiliate.id,
      visitorId,
      landing,
      request.headers.get("referer"),
      hashWithSecret(ip),
      hashWithSecret(ua),
      deviceType(ua),
      campaign,
    ],
  );

  const days = await settingNumber("cookie_duration_days", 30);
  const response = NextResponse.json({ ok: true, visitId: visit.rows[0].id });
  const expires = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  response.cookies.set(VISITOR_COOKIE, visitorId, { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", expires });
  response.cookies.set(AFFILIATE_COOKIE, JSON.stringify({
    affiliateId: affiliate.id,
    slug: affiliate.slug,
    visitId: visit.rows[0].id,
    ts: Date.now(),
    campaign,
  }), { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production", expires });
  return response;
}
