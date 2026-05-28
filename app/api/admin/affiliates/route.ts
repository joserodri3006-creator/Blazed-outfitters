import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";
import { updateAffiliateDecision } from "@/lib/affiliate/service";

export async function GET(request: NextRequest) {
  await requireAdmin();
  const status = request.nextUrl.searchParams.get("status");
  const search = request.nextUrl.searchParams.get("search");
  const params: unknown[] = [];
  const where: string[] = [];
  if (status) {
    params.push(status);
    where.push(`a.status = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    where.push(`(a.display_name ilike $${params.length} or a.email ilike $${params.length} or a.slug ilike $${params.length})`);
  }
  const res = await query(
    `select a.*, c.code coupon_code,
            coalesce(v.visits, 0) visits,
            coalesce(o.sales, 0) sales,
            coalesce(cm.pending, 0) pending_commissions,
            coalesce(cm.approved, 0) approved_commissions
     from affiliates a
     left join affiliate_coupons c on c.affiliate_id = a.id
     left join (select affiliate_id, count(*) visits from affiliate_visits group by affiliate_id) v on v.affiliate_id = a.id
     left join (select affiliate_id, count(*) sales from affiliate_orders group by affiliate_id) o on o.affiliate_id = a.id
     left join (
       select affiliate_id,
         sum(case when status = 'pending' then commission_amount else 0 end) pending,
         sum(case when status = 'approved' then commission_amount else 0 end) approved
       from affiliate_commissions group by affiliate_id
     ) cm on cm.affiliate_id = a.id
     ${where.length ? `where ${where.join(" and ")}` : ""}
     order by a.created_at desc
     limit 200`,
    params,
  );
  return NextResponse.json(res.rows);
}

export async function PATCH(request: NextRequest) {
  await requireAdmin();
  const body = await request.json() as { id?: string; status?: string; notes?: string };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (!body.status) return NextResponse.json({ error: "Missing status" }, { status: 400 });
  const affiliate = await updateAffiliateDecision({
    id: body.id,
    status: body.status as "active" | "rejected" | "suspended" | "inactive" | "pending",
    note: body.notes,
  });
  return NextResponse.json(affiliate);
}
