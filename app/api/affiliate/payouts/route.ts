import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId } from "@/lib/affiliate/service";
import { query } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) return NextResponse.json({ error: "Affiliate profile not found" }, { status: 404 });
  const res = await query(
    `select id, amount, currency, status, payout_method, payout_reference, period_start, period_end, created_at, paid_at
     from affiliate_payouts where affiliate_id = $1 order by created_at desc`,
    [affiliate.id],
  );
  return NextResponse.json(res.rows);
}
