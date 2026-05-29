import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import AffiliateLogoutButton from "@/app/components/affiliate/AffiliateLogoutButton";
import { AdminAffiliateContactForm, AdminAffiliateEditor } from "@/app/components/affiliate/AdminAffiliateEditor";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateById, getAffiliatePerformanceBreakdown } from "@/lib/affiliate/service";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

function euro(value: unknown) {
  return `€${Number(value || 0).toFixed(2)}`;
}

function PerformanceMiniTable({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; clicks: number; sales: number; revenue: number; conversionRate: number }[];
}) {
  return (
    <div className="border border-paper3 bg-paper2 overflow-x-auto">
      <div className="p-4">
        <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-1">Performance</p>
        <h3 className="font-heading text-2xl text-ink">{title}</h3>
      </div>
      <table className="w-full min-w-[460px] text-left font-body text-xs">
        <thead className="bg-paper text-ink3 uppercase tracking-[0.16em]">
          <tr><th className="p-3">Zeitraum</th><th className="p-3 text-right">Klicks</th><th className="p-3 text-right">Sales</th><th className="p-3 text-right">Umsatz</th><th className="p-3 text-right">CR</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-t border-paper3">
              <td className="p-3 whitespace-nowrap">{row.label}</td>
              <td className="p-3 text-right">{row.clicks}</td>
              <td className="p-3 text-right">{row.sales}</td>
              <td className="p-3 text-right">{euro(row.revenue)}</td>
              <td className="p-3 text-right">{row.conversionRate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminAffiliateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/affiliate/login");
  if (user.role !== "admin") redirect("/affiliate/dashboard");

  const { id } = await params;
  const affiliate = await affiliateById(id);
  if (!affiliate) notFound();

  const [coupon, commissions, parentOptions, performance] = await Promise.all([
    query<{ code: string; discount_value: string; usage_count: string }>(
      `select code, discount_value, usage_count from affiliate_coupons where affiliate_id = $1 order by created_at desc limit 1`,
      [affiliate.id],
    ),
    query(
      `select order_id, level, rate_value, commissionable_amount, commission_amount, status, created_at
       from affiliate_commissions where affiliate_id = $1 order by created_at desc limit 30`,
      [affiliate.id],
    ),
    query<{ id: string; display_name: string; email: string }>(
      `select id, display_name, email from affiliates where id <> $1 order by display_name asc`,
      [affiliate.id],
    ),
    getAffiliatePerformanceBreakdown(affiliate.id),
  ]);

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <Link href="/admin/affiliates" className="font-body text-xs text-ink3 underline underline-offset-4 hover:text-ink">Zurück zum Admin</Link>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mt-6 mb-2">Affiliate bearbeiten</p>
            <h1 className="font-heading italic text-[clamp(2.4rem,8vw,5rem)] text-ink leading-none break-words">{affiliate.display_name}</h1>
            <p className="font-body text-sm text-ink3 mt-3">{affiliate.email}</p>
          </div>
          <AffiliateLogoutButton />
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            ["Status", affiliate.status],
            ["Coupon", coupon.rows[0]?.code ?? "-"],
            ["Direkt-Provision", affiliate.commission_rate ? `${affiliate.commission_rate}%` : "Default"],
            ["Level-2-Provision", affiliate.level_2_commission_rate ? `${affiliate.level_2_commission_rate}%` : "Default"],
          ].map(([label, value]) => (
            <div key={label} className="bg-paper2 border border-paper3 p-4 min-h-28">
              <p className="font-body text-[10px] tracking-[0.22em] uppercase text-ink3 mb-2">{label}</p>
              <p className="font-heading text-2xl text-ink break-words">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid xl:grid-cols-[1fr_0.8fr] gap-6">
          <AdminAffiliateEditor affiliate={affiliate} parentOptions={parentOptions.rows} />
          <AdminAffiliateContactForm affiliateId={affiliate.id} affiliateName={affiliate.display_name} />
        </div>

        <div className="grid xl:grid-cols-2 gap-6">
          <PerformanceMiniTable title="Tagesbasis" rows={performance.day.rows} />
          <PerformanceMiniTable title="Wochenbasis" rows={performance.week.rows} />
          <PerformanceMiniTable title="Monatsbasis" rows={performance.month.rows} />
          <PerformanceMiniTable title="Quartalsbasis" rows={performance.quarter.rows} />
          <div className="xl:col-span-2">
            <PerformanceMiniTable title="Jahresbasis" rows={performance.year.rows} />
          </div>
        </div>

        <div>
          <h2 className="font-heading text-3xl text-ink mb-4">Letzte Provisionen</h2>
          <div className="border border-paper3 overflow-x-auto bg-paper2">
            <table className="w-full min-w-[680px] text-left font-body text-xs">
              <thead className="bg-paper text-ink3 uppercase tracking-[0.16em]">
                <tr><th className="p-3">Order</th><th className="p-3">Level</th><th className="p-3 text-right">Rate</th><th className="p-3 text-right">Basis</th><th className="p-3 text-right">Provision</th><th className="p-3">Status</th></tr>
              </thead>
              <tbody>
                {commissions.rows.map((row) => (
                  <tr key={`${String(row.order_id)}-${String(row.level)}`} className="border-t border-paper3">
                    <td className="p-3">{String(row.order_id)}</td>
                    <td className="p-3">{String(row.level)}</td>
                    <td className="p-3 text-right">{String(row.rate_value)}%</td>
                    <td className="p-3 text-right">{euro(row.commissionable_amount)}</td>
                    <td className="p-3 text-right">{euro(row.commission_amount)}</td>
                    <td className="p-3 uppercase">{String(row.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
