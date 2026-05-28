import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  await requireAdmin();
  const status = request.nextUrl.searchParams.get("status");
  const res = await query(
    `select c.*, a.display_name, a.email
     from affiliate_commissions c
     join affiliates a on a.id = c.affiliate_id
     ${status ? "where c.status = $1" : ""}
     order by c.created_at desc
     limit 300`,
    status ? [status] : [],
  );
  return NextResponse.json(res.rows);
}

export async function PATCH(request: Request) {
  await requireAdmin();
  const body = await request.json() as { id?: string; status?: string; reason?: string };
  if (!body.id || !body.status) return NextResponse.json({ error: "Missing id/status" }, { status: 400 });
  const res = await query(
    `update affiliate_commissions
     set status = $2,
         reason = coalesce($3, reason),
         approved_at = case when $2 = 'approved' then now() else approved_at end,
         cancelled_at = case when $2 in ('cancelled','rejected') then now() else cancelled_at end,
         paid_at = case when $2 = 'paid' then now() else paid_at end
     where id = $1
     returning *`,
    [body.id, body.status, body.reason || null],
  );
  return NextResponse.json(res.rows[0]);
}
