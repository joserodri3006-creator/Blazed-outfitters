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
  const body = await request.json() as {
    id?: string;
    status?: string;
    notes?: string;
    firstName?: string;
    lastName?: string;
    displayName?: string;
    mainChannel?: string;
    socialUrl?: string;
    websiteUrl?: string;
    targetAudience?: string;
    country?: string;
    payoutEmail?: string;
    iban?: string;
    parentAffiliateId?: string | null;
    commissionRate?: string | number | null;
    level2CommissionRate?: string | number | null;
  };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  if (body.parentAffiliateId && body.parentAffiliateId === body.id) {
    return NextResponse.json({ error: "Affiliate kann nicht sein eigener Parent sein." }, { status: 400 });
  }

  if (body.status && Object.keys(body).every((key) => ["id", "status", "notes"].includes(key))) {
    const affiliate = await updateAffiliateDecision({
      id: body.id,
      status: body.status as "active" | "rejected" | "suspended" | "inactive" | "pending",
      note: body.notes,
    });
    return NextResponse.json(affiliate);
  }

  const rate = body.commissionRate === "" || body.commissionRate == null ? null : Number(body.commissionRate);
  const level2Rate = body.level2CommissionRate === "" || body.level2CommissionRate == null ? null : Number(body.level2CommissionRate);
  if ((rate != null && (!Number.isFinite(rate) || rate < 0 || rate > 100))
    || (level2Rate != null && (!Number.isFinite(level2Rate) || level2Rate < 0 || level2Rate > 100))) {
    return NextResponse.json({ error: "Provisionssätze müssen zwischen 0 und 100 liegen." }, { status: 400 });
  }

  const res = await query(
    `update affiliates
     set status = coalesce($2, status),
         first_name = coalesce(nullif($3, ''), first_name),
         last_name = coalesce(nullif($4, ''), last_name),
         display_name = coalesce(nullif($5, ''), display_name),
         main_channel = coalesce(nullif($6, ''), main_channel),
         social_url = nullif($7, ''),
         website_url = nullif($8, ''),
         target_audience = nullif($9, ''),
         country = coalesce(nullif($10, ''), country),
         payout_email = nullif($11, ''),
         iban = nullif($12, ''),
         payout_method = case
           when nullif($11, '') is not null then 'paypal'
           when nullif($12, '') is not null then 'iban'
           else payout_method
         end,
         notes = $13,
         referred_by_affiliate_id = $14,
         commission_rate = $15,
         level_2_commission_rate = $16,
         approved_at = case when $2 = 'active' and approved_at is null then now() else approved_at end,
         suspended_at = case when $2 = 'suspended' then now() else suspended_at end,
         updated_at = now()
     where id = $1
     returning *`,
    [
      body.id,
      body.status || null,
      body.firstName ?? null,
      body.lastName ?? null,
      body.displayName ?? null,
      body.mainChannel ?? null,
      body.socialUrl ?? null,
      body.websiteUrl ?? null,
      body.targetAudience ?? null,
      body.country ?? null,
      body.payoutEmail ?? null,
      body.iban ?? null,
      body.notes ?? null,
      body.parentAffiliateId || null,
      rate,
      level2Rate,
    ],
  );
  return NextResponse.json(res.rows[0]);
}
