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
    `select id, order_id, level, rate_value, commissionable_amount, commission_amount, status, reason, created_at, approved_at, paid_at
     from affiliate_commissions where affiliate_id = $1 order by created_at desc limit 100`,
    [affiliate.id],
  );
  return NextResponse.json(res.rows);
}
