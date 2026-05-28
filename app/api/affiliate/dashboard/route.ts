import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId, generateReferralLink, getAffiliateDashboard } from "@/lib/affiliate/service";
import { publicBaseUrl } from "@/lib/affiliate/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) return NextResponse.json({ error: "Affiliate profile not found" }, { status: 404 });
  const dashboard = await getAffiliateDashboard(affiliate.id);
  return NextResponse.json({
    affiliate,
    dashboard,
    referralUrl: `${publicBaseUrl()}?ref=${affiliate.slug}`,
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) return NextResponse.json({ error: "Affiliate profile not found" }, { status: 404 });
  const body = await request.json() as { targetUrl?: string; campaign?: string };
  const generatedUrl = await generateReferralLink(affiliate, String(body.targetUrl ?? "/shop"), body.campaign);
  return NextResponse.json({ generatedUrl });
}
