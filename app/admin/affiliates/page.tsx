import { redirect } from "next/navigation";
import { AdminAffiliateActions, AdminCommissionActions, PayoutRunButton } from "@/app/components/affiliate/AdminAffiliateActions";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

function euro(value: unknown) {
  return `€${Number(value || 0).toFixed(2)}`;
}

export default async function AdminAffiliatesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/affiliate/login");
  if (user.role !== "admin") redirect("/affiliate/dashboard");

  const [summaryAffiliates, visits, revenue, commissions, affiliates, commissionRows, payouts] = await Promise.all([
    query<{ status: string; count: string }>(`select status, count(*) from affiliates group by status`),
    query<{ count: string }>(`select count(*) from affiliate_visits`),
    query<{ revenue: string; sales: string }>(`select coalesce(sum(commissionable_amount),0) revenue, count(*) sales from affiliate_orders`),
    query<{ status: string; amount: string }>(`select status, coalesce(sum(commission_amount),0) amount from affiliate_commissions group by status`),
    query(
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
       order by a.created_at desc limit 200`,
    ),
    query(
      `select c.*, a.display_name
       from affiliate_commissions c
       join affiliates a on a.id = c.affiliate_id
       order by c.created_at desc limit 80`,
    ),
    query(
      `select p.*, a.display_name from affiliate_payouts p join affiliates a on a.id = p.affiliate_id order by p.created_at desc limit 30`,
    ),
  ]);

  const affiliateCounts = Object.fromEntries(summaryAffiliates.rows.map((row) => [row.status, row.count]));
  const commissionTotals = Object.fromEntries(commissions.rows.map((row) => [row.status, row.amount]));

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-6 py-10">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Blazed Affiliate Admin</p>
          <h1 className="font-heading italic text-[clamp(2.5rem,6vw,5rem)] text-ink leading-none">Programmsteuerung</h1>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        <div className="grid md:grid-cols-4 gap-4">
          {[
            ["Aktiv", affiliateCounts.active ?? 0],
            ["Pending", affiliateCounts.pending ?? 0],
            ["Visits", visits.rows[0]?.count ?? 0],
            ["Sales", revenue.rows[0]?.sales ?? 0],
            ["Affiliate-Umsatz", euro(revenue.rows[0]?.revenue)],
            ["Offen", euro(commissionTotals.pending)],
            ["Freigegeben", euro(commissionTotals.approved)],
            ["Ausgezahlt", euro(commissionTotals.paid)],
          ].map(([label, value]) => (
            <div key={label} className="bg-paper2 border border-paper3 p-5">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3 mb-2">{label}</p>
              <p className="font-heading text-3xl text-ink">{value}</p>
            </div>
          ))}
        </div>

        <div>
          <h2 className="font-heading text-3xl text-ink mb-4">Affiliates</h2>
          <div className="border border-paper3 overflow-x-auto">
            <table className="w-full text-left font-body text-xs">
              <thead className="bg-paper2 text-ink3 uppercase tracking-[0.16em]">
                <tr><th className="p-3">Name</th><th className="p-3">Status</th><th className="p-3">Code</th><th className="p-3">Visits</th><th className="p-3">Sales</th><th className="p-3">Provision</th><th className="p-3">Aktion</th></tr>
              </thead>
              <tbody>
                {affiliates.rows.map((row) => (
                  <tr key={String(row.id)} className="border-t border-paper3 align-top">
                    <td className="p-3"><span className="font-semibold">{String(row.display_name)}</span><br /><span className="text-ink3">{String(row.email)}</span></td>
                    <td className="p-3 uppercase">{String(row.status)}</td>
                    <td className="p-3">{String(row.coupon_code ?? "-")}</td>
                    <td className="p-3">{String(row.visits)}</td>
                    <td className="p-3">{String(row.sales)}</td>
                    <td className="p-3">{euro(row.pending_commissions)} / {euro(row.approved_commissions)}</td>
                    <td className="p-3"><AdminAffiliateActions id={String(row.id)} status={String(row.status)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="font-heading text-3xl text-ink mb-4">Provisionen</h2>
          <div className="border border-paper3 overflow-x-auto">
            <table className="w-full text-left font-body text-xs">
              <thead className="bg-paper2 text-ink3 uppercase tracking-[0.16em]">
                <tr><th className="p-3">Affiliate</th><th className="p-3">Order</th><th className="p-3">Level</th><th className="p-3">Betrag</th><th className="p-3">Status</th><th className="p-3">Aktion</th></tr>
              </thead>
              <tbody>
                {commissionRows.rows.map((row) => (
                  <tr key={String(row.id)} className="border-t border-paper3">
                    <td className="p-3">{String(row.display_name)}</td>
                    <td className="p-3">{String(row.order_id)}</td>
                    <td className="p-3">{String(row.level)}</td>
                    <td className="p-3">{euro(row.commission_amount)}</td>
                    <td className="p-3 uppercase">{String(row.status)}</td>
                    <td className="p-3"><AdminCommissionActions id={String(row.id)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-paper2 border border-paper3 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
            <h2 className="font-heading text-3xl text-ink">Auszahlungen</h2>
            <PayoutRunButton />
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {payouts.rows.map((row) => (
              <div key={String(row.id)} className="bg-paper border border-paper3 p-4">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan">{String(row.status)}</p>
                <p className="font-heading text-2xl text-ink">{String(row.display_name)}</p>
                <p className="font-body text-sm text-ink3">{euro(row.amount)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
