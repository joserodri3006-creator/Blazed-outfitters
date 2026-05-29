import { redirect } from "next/navigation";
import Link from "next/link";
import AffiliateLogoutButton from "@/app/components/affiliate/AffiliateLogoutButton";
import { AdminAffiliateActions, AdminCommissionActions, PayoutRunButton } from "@/app/components/affiliate/AdminAffiliateActions";
import AdminAssetManager from "@/app/components/affiliate/AdminAssetManager";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { getAffiliateProgramPerformanceBreakdown } from "@/lib/affiliate/service";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

const ADMIN_TABS = [
  { id: "overview", label: "Übersicht" },
  { id: "reporting", label: "Reporting" },
  { id: "affiliates", label: "Affiliates" },
  { id: "commissions", label: "Provisionen" },
  { id: "payouts", label: "Auszahlungen" },
  { id: "assets", label: "Werbemittel" },
] as const;

type AdminTabId = (typeof ADMIN_TABS)[number]["id"];

function euro(value: unknown) {
  return `€${Number(value || 0).toFixed(2)}`;
}

function activeAdminTab(tab?: string): AdminTabId {
  return ADMIN_TABS.some((item) => item.id === tab) ? tab as AdminTabId : "overview";
}

function AdminTabNav({ current }: { current: AdminTabId }) {
  return (
    <nav className="overflow-x-auto border-y border-paper3 bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex min-w-max">
        {ADMIN_TABS.map((tab) => (
          <Link
            key={tab.id}
            href={`/admin/affiliates?tab=${tab.id}`}
            className={`h-14 px-4 sm:px-5 inline-flex items-center font-body text-[10px] tracking-[0.18em] uppercase border-b-2 ${
              current === tab.id
                ? "border-sage text-ink"
                : "border-transparent text-ink3 hover:text-ink"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function PerformanceTable({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; clicks: number; sales: number; revenue: number; conversionRate: number }[];
}) {
  return (
    <div className="border border-paper3 bg-paper2 overflow-x-auto">
      <div className="p-4">
        <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-1">Programm</p>
        <h3 className="font-heading text-2xl text-ink">{title}</h3>
      </div>
      <table className="w-full min-w-[520px] text-left font-body text-xs">
        <thead className="bg-paper text-ink3 uppercase tracking-[0.16em]">
          <tr><th className="p-3">Zeitraum</th><th className="p-3 text-right">Besuche</th><th className="p-3 text-right">Sales</th><th className="p-3 text-right">Umsatz</th><th className="p-3 text-right">CR</th></tr>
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

export default async function AdminAffiliatesPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/affiliate/login");
  if (user.role !== "admin") redirect("/affiliate/dashboard");
  const selectedTab = activeAdminTab((await searchParams)?.tab);

  const [summaryAffiliates, visits, revenue, commissions, affiliates, commissionRows, payouts, performance, assets] = await Promise.all([
    query<{ status: string; count: string }>(`select status, count(*) from affiliates group by status`),
    query<{ count: string }>(`select count(*) from affiliate_visits`),
    query<{ revenue: string; sales: string }>(`select coalesce(sum(commissionable_amount),0) revenue, count(*) sales from affiliate_orders`),
    query<{ status: string; amount: string }>(`select status, coalesce(sum(commission_amount),0) amount from affiliate_commissions group by status`),
    query(
      `select a.*, c.code coupon_code,
              parent.display_name parent_name,
              coalesce(v.visits, 0) visits,
              coalesce(o.sales, 0) sales,
              coalesce(cm.pending, 0) pending_commissions,
              coalesce(cm.approved, 0) approved_commissions
       from affiliates a
       left join affiliate_coupons c on c.affiliate_id = a.id
       left join affiliates parent on parent.id = a.referred_by_affiliate_id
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
    getAffiliateProgramPerformanceBreakdown(),
    query(
      `select id, title, description, category, file_url, thumbnail_url, status, created_at
       from affiliate_assets
       order by created_at desc`,
    ),
  ]);

  const affiliateCounts = Object.fromEntries(summaryAffiliates.rows.map((row) => [row.status, row.count]));
  const commissionTotals = Object.fromEntries(commissions.rows.map((row) => [row.status, row.amount]));

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Blazed Affiliate Admin</p>
            <h1 className="font-heading italic text-[clamp(2.5rem,6vw,5rem)] text-ink leading-none">Programmsteuerung</h1>
          </div>
          <AffiliateLogoutButton />
        </div>
      </section>
      <AdminTabNav current={selectedTab} />
      <section className="max-w-7xl mx-auto px-6 py-10 space-y-10">
        {selectedTab === "overview" && (
          <div className="space-y-8">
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
            <div className="grid lg:grid-cols-3 gap-4">
              <Link href="/admin/affiliates?tab=affiliates" className="border border-paper3 bg-paper2 p-5 hover:border-ink">
                <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-2">Verwaltung</p>
                <h2 className="font-heading text-3xl text-ink">Affiliates prüfen</h2>
                <p className="font-body text-sm text-ink3 mt-2">Bewerbungen, Parent-Affiliates und individuelle Sätze bearbeiten.</p>
              </Link>
              <Link href="/admin/affiliates?tab=commissions" className="border border-paper3 bg-paper2 p-5 hover:border-ink">
                <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-2">Finanzen</p>
                <h2 className="font-heading text-3xl text-ink">Provisionen</h2>
                <p className="font-body text-sm text-ink3 mt-2">Offene Provisionen freigeben oder stornieren.</p>
              </Link>
              <Link href="/admin/affiliates?tab=assets" className="border border-paper3 bg-paper2 p-5 hover:border-ink">
                <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-2">Bibliothek</p>
                <h2 className="font-heading text-3xl text-ink">Werbemittel</h2>
                <p className="font-body text-sm text-ink3 mt-2">Materialien pflegen, archivieren und löschen.</p>
              </Link>
            </div>
          </div>
        )}

        {selectedTab === "reporting" && (
          <div>
          <div className="mb-4">
            <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Reporting</p>
            <h2 className="font-heading text-3xl text-ink">Besuche, Sales und Umsatz nach Zeitraum</h2>
          </div>
          <div className="grid xl:grid-cols-2 gap-6">
            <PerformanceTable title="Tagesbasis" rows={performance.day.rows} />
            <PerformanceTable title="Wochenbasis" rows={performance.week.rows} />
            <PerformanceTable title="Monatsbasis" rows={performance.month.rows} />
            <PerformanceTable title="Quartalsbasis" rows={performance.quarter.rows} />
            <div className="xl:col-span-2">
              <PerformanceTable title="Jahresbasis" rows={performance.year.rows} />
            </div>
          </div>
          </div>
        )}

        {selectedTab === "affiliates" && (
          <div>
          <h2 className="font-heading text-3xl text-ink mb-4">Affiliates</h2>
          <div className="border border-paper3 overflow-x-auto">
            <table className="w-full min-w-[980px] text-left font-body text-xs">
              <thead className="bg-paper2 text-ink3 uppercase tracking-[0.16em]">
                <tr><th className="p-3">Name</th><th className="p-3">Status</th><th className="p-3">Code</th><th className="p-3">Parent</th><th className="p-3">Rate</th><th className="p-3">Visits</th><th className="p-3">Sales</th><th className="p-3">Provision</th><th className="p-3">Aktion</th></tr>
              </thead>
              <tbody>
                {affiliates.rows.map((row) => (
                  <tr key={String(row.id)} className="border-t border-paper3 align-top">
                    <td className="p-3">
                      <Link href={`/admin/affiliates/${String(row.id)}`} className="font-semibold underline underline-offset-4 hover:text-sage">{String(row.display_name)}</Link>
                      <br /><span className="text-ink3">{String(row.email)}</span>
                    </td>
                    <td className="p-3 uppercase">{String(row.status)}</td>
                    <td className="p-3">{String(row.coupon_code ?? "-")}</td>
                    <td className="p-3">{String(row.parent_name ?? "-")}</td>
                    <td className="p-3">{row.commission_rate ? `${String(row.commission_rate)}%` : "Default"}</td>
                    <td className="p-3">{String(row.visits)}</td>
                    <td className="p-3">{String(row.sales)}</td>
                    <td className="p-3">{euro(row.pending_commissions)} / {euro(row.approved_commissions)}</td>
                    <td className="p-3">
                      <div className="space-y-2">
                        <AdminAffiliateActions id={String(row.id)} status={String(row.status)} />
                        <Link href={`/admin/affiliates/${String(row.id)}`} className="inline-flex h-8 px-3 items-center border border-paper3 text-ink3 font-body text-[10px] tracking-[0.16em] uppercase hover:border-ink hover:text-ink">Bearbeiten</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </div>
        )}

        {selectedTab === "commissions" && (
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
        )}

        {selectedTab === "payouts" && (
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
        )}

        {selectedTab === "assets" && (
          <div>
          <div className="mb-4">
            <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Bibliothek</p>
            <h2 className="font-heading text-3xl text-ink">Werbemittel verwalten</h2>
          </div>
          <AdminAssetManager assets={assets.rows.map((row) => ({
            id: String(row.id),
            title: String(row.title),
            description: row.description ? String(row.description) : null,
            category: String(row.category),
            file_url: String(row.file_url),
            thumbnail_url: row.thumbnail_url ? String(row.thumbnail_url) : null,
            status: String(row.status),
          }))} />
          </div>
        )}
      </section>
    </main>
  );
}
