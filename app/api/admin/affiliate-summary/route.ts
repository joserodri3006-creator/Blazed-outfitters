import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export async function GET() {
  await requireAdmin();
  const [affiliates, visits, revenue, commissions, top] = await Promise.all([
    query<{ status: string; count: string }>(`select status, count(*) from affiliates group by status`),
    query<{ count: string }>(`select count(*) from affiliate_visits`),
    query<{ revenue: string; sales: string }>(`select coalesce(sum(commissionable_amount),0) revenue, count(*) sales from affiliate_orders`),
    query<{ status: string; amount: string }>(`select status, coalesce(sum(commission_amount),0) amount from affiliate_commissions group by status`),
    query(
      `select a.id, a.display_name, a.slug, count(o.id) sales, coalesce(sum(o.commissionable_amount),0) revenue
       from affiliates a
       left join affiliate_orders o on o.affiliate_id = a.id
       group by a.id
       order by revenue desc
       limit 5`,
    ),
  ]);
  return NextResponse.json({ affiliates: affiliates.rows, visits: visits.rows[0], revenue: revenue.rows[0], commissions: commissions.rows, top: top.rows });
}
