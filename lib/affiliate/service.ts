import { query } from "@/lib/db";
import { createCustomerAccount } from "@/lib/affiliate/auth";
import { affiliateDecisionToken, couponFromName, hashWithSecret, money, publicBaseUrl, slugify } from "@/lib/affiliate/utils";
import { affiliateApprovedEmail, affiliateRejectedEmail, sendBrevoEmail } from "@/lib/affiliate/email";
import { syncAffiliateContact } from "@/lib/brevo";
import type { AffiliateProfile } from "@/lib/affiliate/types";

export async function settingNumber(key: string, fallback: number) {
  const res = await query<{ value: unknown }>(`select value from affiliate_settings where key = $1`, [key]);
  const raw = res.rows[0]?.value;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

async function uniqueValue(table: "affiliates" | "affiliate_coupons", column: "slug" | "affiliate_code" | "code", base: string) {
  let value = base;
  for (let i = 2; i < 100; i++) {
    const res = await query(`select 1 from ${table} where ${column} = $1 limit 1`, [value]);
    if (!res.rows[0]) return value;
    value = `${base}${i}`;
  }
  return `${base}${Date.now()}`;
}

export async function registerAffiliate(input: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  displayName: string;
  mainChannel: string;
  socialUrl?: string;
  websiteUrl?: string;
  targetAudience?: string;
  country: string;
  phone?: string;
  vatId?: string;
  payoutEmail?: string;
  iban?: string;
  notes?: string;
  referrerSlug?: string;
}) {
  const normalizedEmail = input.email.toLowerCase().trim();
  const baseSlug = slugify(input.displayName || `${input.firstName}-${input.lastName}`) || `affiliate-${Date.now()}`;
  const existing = await query<{ type: string }>(
    `select 'email' type from affiliates where lower(email) = lower($1)
     union all
     select 'slug' type from affiliates where slug = $2
     limit 1`,
    [normalizedEmail, baseSlug],
  );
  if (existing.rows[0]?.type === "email") {
    throw new Error("Für diese E-Mail-Adresse liegt bereits eine Affiliate-Bewerbung vor. Bitte logge dich ein oder kontaktiere uns, falls du etwas ändern möchtest.");
  }
  if (existing.rows[0]?.type === "slug") {
    throw new Error("Dieser Affiliate-Name ist bereits vergeben. Bitte wähle einen anderen Anzeigenamen.");
  }

  const user = await createCustomerAccount({
    email: normalizedEmail,
    password: input.password,
    firstName: input.firstName,
    lastName: input.lastName,
    role: "affiliate",
  });
  const slug = await uniqueValue("affiliates", "slug", baseSlug);
  const code = await uniqueValue("affiliates", "affiliate_code", slug.toUpperCase().replace(/-/g, ""));
  const coupon = await uniqueValue("affiliate_coupons", "code", couponFromName(input.displayName));
  const discount = await settingNumber("default_coupon_discount", 5);

  const referrer = input.referrerSlug
    ? await query<{ id: string }>(`select id from affiliates where slug = $1 and status = 'active'`, [input.referrerSlug])
    : { rows: [] };

  const affiliate = await query<AffiliateProfile>(
    `insert into affiliates (
       user_id, affiliate_code, slug, first_name, last_name, display_name, email, status,
       main_channel, social_url, website_url, target_audience, country, phone, vat_id,
       payout_method, payout_email, iban, notes, referred_by_affiliate_id
     ) values ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     returning *`,
    [
      user.id,
      code,
      slug,
      input.firstName,
      input.lastName,
      input.displayName,
      normalizedEmail,
      input.mainChannel,
      input.socialUrl || null,
      input.websiteUrl || null,
      input.targetAudience || null,
      input.country,
      input.phone || null,
      input.vatId || null,
      input.payoutEmail ? "paypal" : input.iban ? "iban" : null,
      input.payoutEmail || null,
      input.iban || null,
      input.notes || null,
      referrer.rows[0]?.id ?? null,
    ],
  );

  await query(
    `insert into affiliate_coupons (affiliate_id, code, discount_value) values ($1, $2, $3)`,
    [affiliate.rows[0].id, coupon, discount],
  );

  return affiliate.rows[0];
}

export async function affiliateById(id: string) {
  const res = await query<AffiliateProfile & Record<string, unknown>>(`select * from affiliates where id = $1`, [id]);
  return res.rows[0] ?? null;
}

export function affiliateDecisionLinks(affiliateId: string) {
  const token = affiliateDecisionToken(affiliateId);
  const base = publicBaseUrl();
  return {
    approve: `${base}/admin/affiliate-decision/${affiliateId}?decision=active&token=${token}`,
    reject: `${base}/admin/affiliate-decision/${affiliateId}?decision=rejected&token=${token}`,
  };
}

export async function updateAffiliateDecision(input: {
  id: string;
  status: "active" | "rejected" | "suspended" | "inactive" | "pending";
  note?: string;
  notify?: boolean;
}) {
  const res = await query<AffiliateProfile>(
    `with _skip as (
       select set_config('app.skip_affiliate_status_event', 'true', true)
     )
     update affiliates
     set status = $2,
         notes = case
           when $3::text is null or $3::text = '' then notes
           when notes is null or notes = '' then $3::text
           else notes || E'\n\n' || $3::text
         end,
         approved_at = case when $2 = 'active' and approved_at is null then now() else approved_at end,
         suspended_at = case when $2 = 'suspended' then now() else suspended_at end,
         updated_at = now()
     from _skip
     where id = $1
     returning *`,
    [input.id, input.status, input.note || null],
  );
  const affiliate = res.rows[0];
  if (!affiliate) return null;

  if (input.notify !== false && (input.status === "active" || input.status === "rejected")) {
    await sendBrevoEmail({
      to: [{ email: affiliate.email, name: affiliate.display_name }],
      subject: input.status === "active"
        ? "Deine Blazed Affiliate-Bewerbung wurde freigegeben"
        : "Update zu deiner Blazed Affiliate-Bewerbung",
      htmlContent: input.status === "active"
        ? affiliateApprovedEmail(affiliate, input.note)
        : affiliateRejectedEmail(affiliate, input.note),
    });
  }

  if (input.status === "active") {
    try {
      await syncAffiliateContact({
        email: affiliate.email,
        firstName: affiliate.first_name,
        lastName: affiliate.last_name,
        displayName: affiliate.display_name,
        status: affiliate.status,
      });
    } catch (error) {
      console.error("[affiliate] Brevo affiliate sync failed:", error);
    }
  }

  return affiliate;
}

export async function processAffiliateStatusEmailEvents(limit = 20) {
  const events = await query<{
    id: string;
    affiliate_id: string;
    event_type: "affiliate_approved" | "affiliate_rejected";
    note: string | null;
  }>(
    `update affiliate_email_events
     set status = 'processing', attempts = attempts + 1
     where id in (
       select id from affiliate_email_events
       where status in ('pending', 'failed') and attempts < 5
       order by created_at asc
       limit $1
       for update skip locked
     )
     returning id, affiliate_id, event_type, note`,
    [limit],
  );

  const results = [];
  for (const event of events.rows) {
    try {
      const affiliate = await affiliateById(event.affiliate_id);
      if (!affiliate) throw new Error("Affiliate not found");
      await sendBrevoEmail({
        to: [{ email: affiliate.email, name: affiliate.display_name }],
        subject: event.event_type === "affiliate_approved"
          ? "Deine Blazed Affiliate-Bewerbung wurde freigegeben"
          : "Update zu deiner Blazed Affiliate-Bewerbung",
        htmlContent: event.event_type === "affiliate_approved"
          ? affiliateApprovedEmail(affiliate, event.note ?? undefined)
          : affiliateRejectedEmail(affiliate, event.note ?? undefined),
      });
      if (event.event_type === "affiliate_approved") {
        try {
          await syncAffiliateContact({
            email: affiliate.email,
            firstName: affiliate.first_name,
            lastName: affiliate.last_name,
            displayName: affiliate.display_name,
            status: "active",
          });
        } catch (error) {
          console.error("[affiliate-status-events] Brevo affiliate sync failed:", error);
        }
      }
      await query(
        `update affiliate_email_events set status = 'sent', processed_at = now(), last_error = null where id = $1`,
        [event.id],
      );
      results.push({ id: event.id, ok: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await query(
        `update affiliate_email_events set status = 'failed', last_error = $2 where id = $1`,
        [event.id, message.slice(0, 1000)],
      );
      results.push({ id: event.id, ok: false, error: message });
    }
  }

  return results;
}

export async function affiliateByUserId(userId: string) {
  const res = await query<AffiliateProfile>(`select * from affiliates where user_id = $1`, [userId]);
  return res.rows[0] ?? null;
}

export async function affiliateBySlug(slug: string) {
  const res = await query<AffiliateProfile>(`select * from affiliates where slug = $1 and status = 'active'`, [slug]);
  return res.rows[0] ?? null;
}

export async function affiliateCoupon(code: string) {
  const res = await query<{
    code: string;
    discount_value: string;
    affiliate_id: string;
    slug: string;
    display_name: string;
    status: string;
  }>(
    `select c.code, c.discount_value, c.affiliate_id, a.slug, a.display_name, a.status
     from affiliate_coupons c
     join affiliates a on a.id = c.affiliate_id
     where upper(c.code) = upper($1) and c.status = 'active'`,
    [code],
  );
  return res.rows[0] ?? null;
}

export async function getAffiliateDashboard(affiliateId: string) {
  const [visits, orders, commissions, coupon] = await Promise.all([
    query<{ count: string }>(`select count(*) from affiliate_visits where affiliate_id = $1`, [affiliateId]),
    query<{ count: string; revenue: string }>(
      `select count(*), coalesce(sum(commissionable_amount), 0) revenue from affiliate_orders where affiliate_id = $1`,
      [affiliateId],
    ),
    query<{ status: string; amount: string }>(
      `select status, coalesce(sum(commission_amount), 0) amount
       from affiliate_commissions where affiliate_id = $1 group by status`,
      [affiliateId],
    ),
    query<{ code: string; discount_value: string }>(
      `select code, discount_value from affiliate_coupons where affiliate_id = $1 order by created_at desc limit 1`,
      [affiliateId],
    ),
  ]);

  const visitCount = Number(visits.rows[0]?.count ?? 0);
  const saleCount = Number(orders.rows[0]?.count ?? 0);
  const revenue = Number(orders.rows[0]?.revenue ?? 0);
  const byStatus = Object.fromEntries(commissions.rows.map((r) => [r.status, Number(r.amount)]));

  return {
    visits: visitCount,
    sales: saleCount,
    conversionRate: visitCount ? money((saleCount / visitCount) * 100) : 0,
    revenue: money(revenue),
    pending: money(byStatus.pending ?? 0),
    approved: money(byStatus.approved ?? 0),
    paid: money(byStatus.paid ?? 0),
    rejected: money(byStatus.rejected ?? 0),
    coupon: coupon.rows[0] ?? null,
  };
}

const PERFORMANCE_PERIODS = {
  day: {
    label: "Tage",
    trunc: "day",
    interval: "1 day",
    lookback: "13 days",
    format: "DD.MM.",
  },
  week: {
    label: "Wochen",
    trunc: "week",
    interval: "1 week",
    lookback: "11 weeks",
    format: "IYYY \"KW\" IW",
  },
  month: {
    label: "Monate",
    trunc: "month",
    interval: "1 month",
    lookback: "11 months",
    format: "Mon YYYY",
  },
  quarter: {
    label: "Quartale",
    trunc: "quarter",
    interval: "3 months",
    lookback: "21 months",
    format: "\"Q\"Q YYYY",
  },
  year: {
    label: "Jahre",
    trunc: "year",
    interval: "1 year",
    lookback: "4 years",
    format: "YYYY",
  },
} as const;

export type AffiliatePerformancePeriod = keyof typeof PERFORMANCE_PERIODS;

export async function getAffiliatePerformanceBreakdown(affiliateId: string) {
  const entries = await Promise.all(
    Object.entries(PERFORMANCE_PERIODS).map(async ([key, config]) => {
      const res = await query<{
        bucket: string;
        label: string;
        clicks: string;
        sales: string;
        revenue: string;
      }>(
        `with buckets as (
           select generate_series(
             date_trunc('${config.trunc}', now()) - interval '${config.lookback}',
             date_trunc('${config.trunc}', now()),
             interval '${config.interval}'
           ) bucket
         ),
         visit_stats as (
           select date_trunc('${config.trunc}', created_at) bucket, count(*) clicks
           from affiliate_visits
           where affiliate_id = $1
             and created_at >= date_trunc('${config.trunc}', now()) - interval '${config.lookback}'
           group by 1
         ),
         order_stats as (
           select date_trunc('${config.trunc}', created_at) bucket,
                  count(*) sales,
                  coalesce(sum(commissionable_amount), 0) revenue
           from affiliate_orders
           where affiliate_id = $1
             and created_at >= date_trunc('${config.trunc}', now()) - interval '${config.lookback}'
           group by 1
         )
         select b.bucket::text,
                to_char(b.bucket, '${config.format}') label,
                coalesce(v.clicks, 0)::text clicks,
                coalesce(o.sales, 0)::text sales,
                coalesce(o.revenue, 0)::text revenue
         from buckets b
         left join visit_stats v on v.bucket = b.bucket
         left join order_stats o on o.bucket = b.bucket
         order by b.bucket desc`,
        [affiliateId],
      );
      return [
        key,
        {
          label: config.label,
          rows: res.rows.map((row) => ({
            bucket: row.bucket,
            label: row.label,
            clicks: Number(row.clicks),
            sales: Number(row.sales),
            revenue: money(Number(row.revenue)),
            conversionRate: Number(row.clicks) ? money((Number(row.sales) / Number(row.clicks)) * 100) : 0,
          })),
        },
      ] as const;
    }),
  );

  return Object.fromEntries(entries) as Record<AffiliatePerformancePeriod, {
    label: string;
    rows: {
      bucket: string;
      label: string;
      clicks: number;
      sales: number;
      revenue: number;
      conversionRate: number;
    }[];
  }>;
}

export async function getAffiliateProgramPerformanceBreakdown() {
  const entries = await Promise.all(
    Object.entries(PERFORMANCE_PERIODS).map(async ([key, config]) => {
      const res = await query<{
        bucket: string;
        label: string;
        clicks: string;
        sales: string;
        revenue: string;
      }>(
        `with buckets as (
           select generate_series(
             date_trunc('${config.trunc}', now()) - interval '${config.lookback}',
             date_trunc('${config.trunc}', now()),
             interval '${config.interval}'
           ) bucket
         ),
         visit_stats as (
           select date_trunc('${config.trunc}', created_at) bucket, count(*) clicks
           from affiliate_visits
           where created_at >= date_trunc('${config.trunc}', now()) - interval '${config.lookback}'
           group by 1
         ),
         order_stats as (
           select date_trunc('${config.trunc}', created_at) bucket,
                  count(*) sales,
                  coalesce(sum(commissionable_amount), 0) revenue
           from affiliate_orders
           where created_at >= date_trunc('${config.trunc}', now()) - interval '${config.lookback}'
           group by 1
         )
         select b.bucket::text,
                to_char(b.bucket, '${config.format}') label,
                coalesce(v.clicks, 0)::text clicks,
                coalesce(o.sales, 0)::text sales,
                coalesce(o.revenue, 0)::text revenue
         from buckets b
         left join visit_stats v on v.bucket = b.bucket
         left join order_stats o on o.bucket = b.bucket
         order by b.bucket desc`,
      );
      return [
        key,
        {
          label: config.label,
          rows: res.rows.map((row) => ({
            bucket: row.bucket,
            label: row.label,
            clicks: Number(row.clicks),
            sales: Number(row.sales),
            revenue: money(Number(row.revenue)),
            conversionRate: Number(row.clicks) ? money((Number(row.sales) / Number(row.clicks)) * 100) : 0,
          })),
        },
      ] as const;
    }),
  );

  return Object.fromEntries(entries) as Record<AffiliatePerformancePeriod, {
    label: string;
    rows: {
      bucket: string;
      label: string;
      clicks: number;
      sales: number;
      revenue: number;
      conversionRate: number;
    }[];
  }>;
}

export async function generateReferralLink(affiliate: AffiliateProfile, targetUrl: string, campaign?: string) {
  const base = publicBaseUrl();
  const url = new URL(targetUrl.startsWith("http") ? targetUrl : `${base}${targetUrl.startsWith("/") ? "" : "/"}${targetUrl}`);
  url.searchParams.set("ref", affiliate.slug);
  if (campaign) url.searchParams.set("campaign", campaign);
  const generated = url.toString();
  await query(
    `insert into affiliate_links (affiliate_id, target_url, generated_url, campaign_name)
     values ($1, $2, $3, $4)`,
    [affiliate.id, url.pathname, generated, campaign || null],
  );
  return generated;
}

export async function recordCheckoutEvent(input: {
  orderId: string;
  customerEmailHash?: string;
  couponCode?: string;
  affiliateCookie?: { affiliateId?: string; visitId?: string } | null;
  orderTotal: number;
  productTotal: number;
  discountTotal: number;
  shippingTotal: number;
  taxTotal: number;
  currency?: string;
}) {
  const coupon = input.couponCode ? await affiliateCoupon(input.couponCode) : null;
  const affiliateId = coupon?.affiliate_id ?? input.affiliateCookie?.affiliateId;
  if (!affiliateId) return { attributed: false };

  const affiliateRes = await query<{ id: string; email: string; referred_by_affiliate_id: string | null; status: string; commission_rate: string | null }>(
    `select id, email, referred_by_affiliate_id, status, commission_rate from affiliates where id = $1`,
    [affiliateId],
  );
  const affiliate = affiliateRes.rows[0];
  if (!affiliate || affiliate.status !== "active") return { attributed: false, reason: "inactive_affiliate" };
  if (input.customerEmailHash && input.customerEmailHash === hashWithSecret(affiliate.email.toLowerCase())) {
    return { attributed: false, reason: "self_purchase" };
  }

  const defaultCommissionRate = await settingNumber("default_commission_rate", 10);
  const commissionRate = Number(affiliate.commission_rate ?? defaultCommissionRate);
  const commissionable = money(Math.max(0, input.productTotal - input.discountTotal - input.taxTotal));
  const commissionAmount = money(commissionable * (commissionRate / 100));
  const attribution = coupon ? "coupon" : "link";

  await query(
    `insert into affiliate_orders (
       order_id, affiliate_id, attribution_type, coupon_code, visit_id, order_total, product_total,
       discount_total, shipping_total, tax_total, commissionable_amount, currency, status
     ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'paid')
     on conflict (order_id) do nothing`,
    [
      input.orderId,
      affiliate.id,
      attribution,
      coupon?.code ?? null,
      input.affiliateCookie?.visitId ?? null,
      money(input.orderTotal),
      money(input.productTotal),
      money(input.discountTotal),
      money(input.shippingTotal),
      money(input.taxTotal),
      commissionable,
      input.currency ?? "EUR",
    ],
  );

  await query(
    `insert into affiliate_commissions
       (affiliate_id, order_id, level, rate_value, commissionable_amount, commission_amount, status)
     select $1, $2, 1, $3, $4, $5, 'pending'
     where not exists (
       select 1 from affiliate_commissions where order_id = $2 and level = 1
     )`,
    [affiliate.id, input.orderId, commissionRate, commissionable, commissionAmount],
  );

  if (input.affiliateCookie?.visitId) {
    await query(
      `update affiliate_visits set converted_at = now(), order_id = $1 where id = $2`,
      [input.orderId, input.affiliateCookie.visitId],
    );
  }

  const level2Enabled = await query<{ value: boolean }>(`select (value #>> '{}')::boolean value from affiliate_settings where key = 'level_2_enabled'`);
  if (level2Enabled.rows[0]?.value && affiliate.referred_by_affiliate_id) {
    const parent = await query<{ level_2_commission_rate: string | null }>(
      `select level_2_commission_rate from affiliates where id = $1 and status = 'active'`,
      [affiliate.referred_by_affiliate_id],
    );
    if (parent.rows[0]) {
      const defaultLevel2Rate = await settingNumber("level_2_rate", 2.5);
      const level2Rate = Number(parent.rows[0].level_2_commission_rate ?? defaultLevel2Rate);
      await query(
        `insert into affiliate_commissions
           (affiliate_id, order_id, level, rate_value, commissionable_amount, commission_amount, status)
         select $1, $2, 2, $3, $4, $5, 'pending'
         where not exists (
           select 1 from affiliate_commissions where order_id = $2 and level = 2
         )`,
        [affiliate.referred_by_affiliate_id, input.orderId, level2Rate, commissionable, money(commissionable * (level2Rate / 100))],
      );
    }
  }

  if (coupon) {
    await query(`update affiliate_coupons set usage_count = usage_count + 1 where code = $1`, [coupon.code]);
  }

  return { attributed: true, affiliateId: affiliate.id, commissionAmount };
}

export async function cancelOrderCommissions(orderId: string, reason: string) {
  await query(
    `update affiliate_commissions
     set status = 'cancelled', cancelled_at = now(), reason = $2
     where order_id = $1 and status in ('pending', 'approved')`,
    [orderId, reason],
  );
  await query(`update affiliate_orders set status = 'cancelled' where order_id = $1`, [orderId]);
}
