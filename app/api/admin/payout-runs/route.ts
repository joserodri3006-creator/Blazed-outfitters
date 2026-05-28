import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";
import { settingNumber } from "@/lib/affiliate/service";

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json().catch(() => ({})) as { periodEnd?: string; markPaid?: boolean };
  const minimum = await settingNumber("minimum_payout", 25);
  const eligible = await query<{
    affiliate_id: string;
    amount: string;
    currency: string;
    commission_ids: string;
    payout_method: string | null;
  }>(
    `select c.affiliate_id,
            coalesce(sum(c.commission_amount), 0) amount,
            'EUR' currency,
            string_agg(c.id::text, ',') commission_ids,
            max(a.payout_method) payout_method
     from affiliate_commissions c
     join affiliates a on a.id = c.affiliate_id
     where c.status = 'approved'
       and c.created_at <= coalesce($1::timestamptz, now())
     group by c.affiliate_id
     having coalesce(sum(c.commission_amount), 0) >= $2`,
    [body.periodEnd || null, minimum],
  );

  const payouts = [];
  for (const row of eligible.rows) {
    const payout = await query<{ id: string }>(
      `insert into affiliate_payouts (affiliate_id, amount, currency, status, payout_method, period_end)
       values ($1, $2, $3, $4, $5, $6)
       returning id`,
      [row.affiliate_id, row.amount, row.currency, body.markPaid ? "paid" : "queued", row.payout_method, body.periodEnd || null],
    );
    const ids = row.commission_ids.split(",");
    await query(
      `update affiliate_commissions
       set payout_id = $1, status = $2, paid_at = case when $2 = 'paid' then now() else paid_at end
       where id = any($3::uuid[])`,
      [payout.rows[0].id, body.markPaid ? "paid" : "approved", ids],
    );
    payouts.push({ ...row, payout_id: payout.rows[0].id });
  }

  return NextResponse.json({ payouts });
}

export async function GET(request: NextRequest) {
  await requireAdmin();
  const format = request.nextUrl.searchParams.get("format");
  const res = await query(
    `select p.id payout_id, a.id affiliate_id, a.display_name name, a.email, a.payout_method,
            coalesce(a.payout_email, a.iban) payout_destination,
            p.amount, p.currency, p.status, p.period_start, p.period_end
     from affiliate_payouts p
     join affiliates a on a.id = p.affiliate_id
     order by p.created_at desc`,
  );
  if (format === "csv") {
    const header = ["payout_id","affiliate_id","name","email","payout_method","payout_destination","amount","currency","status","period_start","period_end"];
    const csv = [
      header.join(","),
      ...res.rows.map((row) => header.map((key) => JSON.stringify((row as Record<string, unknown>)[key] ?? "")).join(",")),
    ].join("\n");
    return new NextResponse(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="affiliate-payouts.csv"`,
      },
    });
  }
  return NextResponse.json(res.rows);
}
