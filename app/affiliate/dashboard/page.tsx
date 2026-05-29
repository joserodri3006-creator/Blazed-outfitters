import Link from "next/link";
import { redirect } from "next/navigation";
import AffiliateContactForm from "@/app/components/affiliate/AffiliateContactForm";
import AffiliateLogoutButton from "@/app/components/affiliate/AffiliateLogoutButton";
import CopyTextButton from "@/app/components/affiliate/CopyTextButton";
import LinkGenerator from "@/app/components/affiliate/LinkGenerator";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId, getAffiliateDashboard, getAffiliatePerformanceBreakdown } from "@/lib/affiliate/service";
import { query } from "@/lib/db";
import { publicBaseUrl } from "@/lib/affiliate/utils";

export const dynamic = "force-dynamic";

const TABS = [
  { id: "overview", label: "Übersicht" },
  { id: "performance", label: "Performance" },
  { id: "links", label: "Links & Code" },
  { id: "commissions", label: "Provisionen" },
  { id: "assets", label: "Werbemittel" },
  { id: "support", label: "Kontakt" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function euro(value: number | string) {
  return `€${Number(value || 0).toFixed(2)}`;
}

function activeTab(tab?: string): TabId {
  return TABS.some((item) => item.id === tab) ? tab as TabId : "overview";
}

const START_STEPS = [
  ["01", "Link platzieren", "Nutze deinen Hauptlink fuer Bio, Stories, DMs und Posts. Fuer einzelne Produkte erzeugst du gezielte Produktlinks."],
  ["02", "Code nennen", "Dein Rabattcode spart 5 Prozent und trackt auch dann sauber, wenn kein Cookie vorhanden ist."],
  ["03", "Kontext geben", "Zeig, warum Blazed zu dir passt. Authentische Empfehlung performt besser als reines Rabatt-Pushing."],
  ["04", "Zahlen pruefen", "Kontrolliere Klicks, Sales, Umsatz und Provisionen regelmaessig nach Zeitraum."],
];

const CAPTION_IDEAS = [
  "Cannabis Culture Streetwear aus Frankfurt. Modern, clean, ohne Klischees.",
  "Style over Stereotypes. Mein Code spart euch 5 Prozent bei Blazed Outfitters.",
  "Limitierte Drops, starke Haltung, kein Massenlook. Link in Bio.",
];

const PUBLIC_GUIDES = [
  {
    title: "Affiliate Guide",
    description: "Onboarding, Referral-Links, Kampagnen und Auszahlung.",
    href: "/affiliate/guide.md",
  },
  {
    title: "Caption Vorlagen",
    description: "Fertige Story-, Feed- und Reel-Captions.",
    href: "/affiliate/captions.md",
  },
  {
    title: "Do's & Don'ts",
    description: "Verhaltensregeln, Transparenz und Brand-Safety.",
    href: "/affiliate/dos-donts.md",
  },
  {
    title: "Reel Hooks",
    description: "Opening Hooks, Content-Formate und Hashtags.",
    href: "/affiliate/reel-hooks.md",
  },
];

function TabNav({ current }: { current: TabId }) {
  return (
    <nav className="overflow-x-auto border-y border-paper3 bg-paper">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex min-w-max">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={`/affiliate/dashboard?tab=${tab.id}`}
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
  const totals = rows.reduce(
    (sum, row) => ({
      clicks: sum.clicks + row.clicks,
      sales: sum.sales + row.sales,
      revenue: sum.revenue + row.revenue,
    }),
    { clicks: 0, sales: 0, revenue: 0 },
  );

  return (
    <section className="border border-paper3 bg-paper2">
      <div className="p-4 sm:p-5 flex items-end justify-between gap-4">
        <div>
          <p className="font-body text-[10px] tracking-[0.22em] uppercase text-tan mb-1">Auswertung</p>
          <h3 className="font-heading text-2xl text-ink">{title}</h3>
        </div>
        <p className="font-body text-xs text-ink3 text-right">{totals.clicks} Klicks · {totals.sales} Sales · {euro(totals.revenue)}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-left font-body text-xs">
          <thead className="bg-paper text-ink3 uppercase tracking-[0.16em]">
            <tr>
              <th className="p-3">Zeitraum</th>
              <th className="p-3 text-right">Klicks</th>
              <th className="p-3 text-right">Sales</th>
              <th className="p-3 text-right">Umsatz</th>
              <th className="p-3 text-right">CR</th>
            </tr>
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
    </section>
  );
}

export default async function AffiliateDashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/affiliate/login");
  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) redirect("/affiliate/register");

  const selectedTab = activeTab((await searchParams)?.tab);
  const dashboard = await getAffiliateDashboard(affiliate.id);
  const performance = await getAffiliatePerformanceBreakdown(affiliate.id);
  const [commissions, payouts, assets] = await Promise.all([
    query(
      `select order_id, level, commission_amount, commissionable_amount, status, created_at
       from affiliate_commissions where affiliate_id = $1 order by created_at desc limit 50`,
      [affiliate.id],
    ),
    query(
      `select amount, currency, status, period_start, period_end, created_at
       from affiliate_payouts where affiliate_id = $1 order by created_at desc limit 12`,
      [affiliate.id],
    ),
    query(
      `select title, description, category, file_url, thumbnail_url from affiliate_assets where status = 'active' order by category, created_at desc limit 120`,
    ),
  ]);
  const referralUrl = `${publicBaseUrl()}?ref=${affiliate.slug}`;
  const affiliateInviteUrl = `${publicBaseUrl()}/affiliate/register?ref_aff=${affiliate.slug}`;

  if (affiliate.status !== "active") {
    return (
      <main className="flex-1 bg-paper">
        <div className="max-w-3xl mx-auto px-6 py-20">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">Status: {affiliate.status}</p>
          <h1 className="font-heading italic text-5xl text-ink mb-4">Deine Bewerbung ist in Pruefung.</h1>
          <p className="font-body text-sm text-ink3 leading-relaxed mb-6">Du kannst dich bereits einloggen. Links und Provisionen werden erst aktiv, wenn dein Profil freigegeben ist.</p>
          <AffiliateLogoutButton />
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Affiliate Portal</p>
            <h1 className="font-heading italic text-[clamp(2.4rem,9vw,5rem)] text-ink leading-none break-words">{affiliate.display_name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/shop" className="h-10 px-4 inline-flex items-center border border-paper3 bg-paper font-body text-[10px] tracking-[0.2em] uppercase text-ink3 hover:border-ink hover:text-ink">Zum Shop</Link>
            <AffiliateLogoutButton />
          </div>
        </div>
      </section>

      <TabNav current={selectedTab} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {selectedTab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                ["Klicks", dashboard.visits],
                ["Sales", dashboard.sales],
                ["Conversion", `${dashboard.conversionRate}%`],
                ["Umsatz", euro(dashboard.revenue)],
                ["Offen", euro(dashboard.pending)],
                ["Freigegeben", euro(dashboard.approved)],
                ["Ausgezahlt", euro(dashboard.paid)],
                ["Rabattcode", dashboard.coupon?.code ?? "-"],
              ].map(([label, value]) => (
                <div key={label} className="bg-paper2 border border-paper3 p-4 sm:p-5 min-h-28">
                  <p className="font-body text-[10px] tracking-[0.22em] uppercase text-ink3 mb-2">{label}</p>
                  <p className="font-heading text-2xl sm:text-3xl text-ink break-words">{value}</p>
                </div>
              ))}
            </div>

            <div className="bg-paper2 border border-paper3 p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
                <div>
                  <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Start Guide</p>
                  <h2 className="font-heading text-3xl text-ink">So startest du sauber</h2>
                </div>
                <p className="font-body text-sm text-ink3 max-w-md leading-relaxed">
                  Dein Ziel ist nicht, moeglichst laut zu verkaufen. Dein Ziel ist, den richtigen Menschen Blazed glaubwuerdig zu zeigen.
                </p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-paper3">
                {START_STEPS.map(([number, title, body]) => (
                  <article key={title} className="bg-paper p-5 min-h-40">
                    <p className="font-body text-[10px] tracking-[0.2em] uppercase text-sage mb-4">{number}</p>
                    <h3 className="font-heading text-2xl text-ink mb-2">{title}</h3>
                    <p className="font-body text-xs leading-relaxed text-ink3">{body}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-3">
              {PUBLIC_GUIDES.map((guide) => (
                <a key={guide.href} href={guide.href} className="block border border-paper3 bg-paper2 p-4 hover:border-ink">
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-sage mb-2">Startmaterial</p>
                  <p className="font-heading text-xl text-ink">{guide.title}</p>
                  <p className="font-body text-xs text-ink3 leading-relaxed mt-1">{guide.description}</p>
                </a>
              ))}
            </div>

            <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6 bg-ink text-paper p-5 sm:p-6">
              <div>
                <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">Partner empfehlen</p>
                <h2 className="font-heading italic text-4xl leading-none mb-4">2. Ebene ist aktiv.</h2>
                <p className="font-body text-sm leading-relaxed text-paper/70">
                  Wenn ein neuer Affiliate ueber deinen Empfehlungslink angenommen wird, bekommst du 2,5 Prozent auf dessen qualifizierte Sales. Das wird nicht von seiner Provision abgezogen.
                </p>
              </div>
              <div className="self-end">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-paper/50 mb-2">Affiliate-Einladungslink</p>
                <CopyTextButton
                  label="Affiliate-Einladungslink kopieren"
                  value={affiliateInviteUrl}
                  className="w-full text-left border border-paper/30 p-4 font-body text-xs text-paper break-all hover:border-paper"
                />
              </div>
            </div>
          </>
        )}

        {selectedTab === "performance" && (
          <div className="space-y-6">
            <div>
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Nachvollziehbarkeit</p>
              <h2 className="font-heading text-4xl text-ink">Klicks, Sales und Umsatz nach Zeitraum</h2>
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

        {selectedTab === "links" && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-ink text-paper p-5 sm:p-6">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">Dein Hauptlink</p>
              <CopyTextButton label="Affiliate-Link kopieren" value={referralUrl} className="font-body text-sm break-all text-left" />
              <div className="mt-6 pt-6 border-t border-paper/20">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-paper/50 mb-2">Rabattcode</p>
                <p className="font-heading text-4xl text-paper">{dashboard.coupon?.code ?? "-"}</p>
                <p className="font-body text-xs text-paper/60 mt-2">5 Prozent Rabatt fuer deine Community.</p>
              </div>
            </div>
            <LinkGenerator />
            <div className="lg:col-span-2 bg-paper2 border border-paper3 p-5 sm:p-6">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">2. Ebene</p>
              <h2 className="font-heading text-3xl text-ink mb-3">Affiliate-Einladungslink</h2>
              <CopyTextButton
                label="Affiliate-Einladungslink kopieren"
                value={affiliateInviteUrl}
                className="w-full text-left bg-paper border border-paper3 p-4 font-body text-xs text-ink3 break-all hover:border-ink"
              />
            </div>
          </div>
        )}

        {selectedTab === "commissions" && (
          <div className="grid lg:grid-cols-[1.25fr_0.75fr] gap-6">
            <div>
              <h2 className="font-heading text-3xl text-ink mb-4">Provisionen</h2>
              <div className="border border-paper3 overflow-x-auto bg-paper2">
                <table className="w-full min-w-[620px] text-left font-body text-xs">
                  <thead className="bg-paper text-ink3 uppercase tracking-[0.16em]">
                    <tr><th className="p-3">Order</th><th className="p-3">Level</th><th className="p-3 text-right">Basis</th><th className="p-3 text-right">Provision</th><th className="p-3">Status</th></tr>
                  </thead>
                  <tbody>
                    {commissions.rows.map((row) => (
                      <tr key={`${String(row.order_id)}-${String(row.level)}`} className="border-t border-paper3">
                        <td className="p-3">{String(row.order_id)}</td>
                        <td className="p-3">{String(row.level)}</td>
                        <td className="p-3 text-right">{euro(String(row.commissionable_amount))}</td>
                        <td className="p-3 text-right">{euro(String(row.commission_amount))}</td>
                        <td className="p-3 uppercase">{String(row.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h2 className="font-heading text-3xl text-ink mb-4">Auszahlungen</h2>
              <div className="space-y-3">
                {payouts.rows.length === 0 && (
                  <p className="border border-paper3 bg-paper2 p-5 font-body text-sm text-ink3">Noch keine Auszahlungsläufe vorhanden.</p>
                )}
                {payouts.rows.map((payout) => (
                  <div key={`${String(payout.created_at)}-${String(payout.amount)}`} className="border border-paper3 bg-paper2 p-4">
                    <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan">{String(payout.status)}</p>
                    <p className="font-heading text-3xl text-ink">{euro(String(payout.amount))}</p>
                    <p className="font-body text-xs text-ink3">{String(payout.currency ?? "EUR")}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === "assets" && (
          <div className="space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
              <div>
                <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Bibliothek</p>
                <h2 className="font-heading text-3xl text-ink">Werbemittel</h2>
              </div>
              <p className="font-body text-sm text-ink3 max-w-xl leading-relaxed">
                Materialien sind nach Kategorien sortiert, damit auch groessere Bibliotheken schnell scanbar bleiben.
              </p>
            </div>
            {Object.entries(
              assets.rows.reduce<Record<string, typeof assets.rows>>((groups, asset) => {
                const category = String(asset.category);
                groups[category] = groups[category] ?? [];
                groups[category].push(asset);
                return groups;
              }, {}),
            ).map(([category, rows]) => (
              <section key={category} className="border border-paper3 bg-paper2">
                <div className="p-4 sm:p-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan mb-1">Kategorie</p>
                    <h3 className="font-heading text-2xl text-ink">{category}</h3>
                  </div>
                  <p className="font-body text-xs text-ink3">{rows.length} Dateien</p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-paper3">
                  {rows.map((asset) => (
                    <a key={String(asset.file_url)} href={String(asset.file_url)} className="block bg-paper p-4 min-h-32 hover:bg-paper2">
                      <p className="font-heading text-xl text-ink leading-tight">{String(asset.title)}</p>
                      {String(asset.description ?? "") && (
                        <p className="font-body text-xs text-ink3 leading-relaxed mt-2">{String(asset.description)}</p>
                      )}
                    </a>
                  ))}
                </div>
              </section>
            ))}
            <div>
              <h2 className="font-heading text-3xl text-ink mb-4">Caption Ideen</h2>
              <div className="grid md:grid-cols-3 gap-3">
                {CAPTION_IDEAS.map((caption) => (
                  <div key={caption} className="bg-paper2 border border-paper3 p-4">
                    <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan mb-2">Caption</p>
                    <p className="font-body text-sm leading-relaxed text-ink3">{caption}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedTab === "support" && (
          <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-6">
            <div className="bg-ink text-paper p-5 sm:p-6">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">Support</p>
              <h2 className="font-heading italic text-4xl leading-none mb-4">Frag uns direkt.</h2>
              <p className="font-body text-sm leading-relaxed text-paper/70">
                Nutze das Formular fuer Tracking-Fragen, Auszahlungen, Werbemittel oder Kooperationsideen. Du bekommst eine Eingangsbestätigung per E-Mail.
              </p>
            </div>
            <AffiliateContactForm />
          </div>
        )}
      </section>
    </main>
  );
}
