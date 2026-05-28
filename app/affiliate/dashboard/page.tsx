import Link from "next/link";
import { redirect } from "next/navigation";
import CopyTextButton from "@/app/components/affiliate/CopyTextButton";
import LinkGenerator from "@/app/components/affiliate/LinkGenerator";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId, getAffiliateDashboard } from "@/lib/affiliate/service";
import { query } from "@/lib/db";
import { publicBaseUrl } from "@/lib/affiliate/utils";

export const dynamic = "force-dynamic";

function euro(value: number | string) {
  return `€${Number(value || 0).toFixed(2)}`;
}

const START_STEPS = [
  {
    title: "Link kopieren",
    body: "Nutze deinen Hauptlink fuer Bio, Stories und DMs. Fuer Produktposts erzeugst du darunter einen direkten Produktlink.",
  },
  {
    title: "Code nennen",
    body: "Dein Rabattcode gibt deiner Community 5 Prozent Rabatt und wird auch ohne Cookie dir zugeordnet.",
  },
  {
    title: "Kontext geben",
    body: "Erklaere kurz, warum Blazed zu dir passt. Glaubwuerdige Empfehlung schlaegt Rabattgeschrei.",
  },
  {
    title: "Performance pruefen",
    body: "Klicks, Sales und Provisionen landen hier im Dashboard. Auszahlungen erfolgen nach Freigabe.",
  },
];

const CAPTION_IDEAS = [
  "Cannabis Culture Streetwear aus Frankfurt. Modern, clean, ohne Klischees.",
  "Style over Stereotypes. Mein Code spart euch 5 Prozent bei Blazed Outfitters.",
  "Limitierte Drops, starke Haltung, kein Massenlook. Link in Bio.",
];

export default async function AffiliateDashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/affiliate/login");
  const affiliate = await affiliateByUserId(user.id);
  if (!affiliate) redirect("/affiliate/register");

  const dashboard = await getAffiliateDashboard(affiliate.id);
  const commissions = await query(
    `select order_id, level, commission_amount, commissionable_amount, status, created_at
     from affiliate_commissions where affiliate_id = $1 order by created_at desc limit 8`,
    [affiliate.id],
  );
  const assets = await query(
    `select title, description, category, file_url, thumbnail_url from affiliate_assets where status = 'active' order by created_at desc limit 8`,
  );
  const referralUrl = `${publicBaseUrl()}?ref=${affiliate.slug}`;
  const affiliateInviteUrl = `${publicBaseUrl()}/affiliate/register?ref_aff=${affiliate.slug}`;

  if (affiliate.status !== "active") {
    return (
      <main className="flex-1 bg-paper">
        <div className="max-w-3xl mx-auto px-6 py-20">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">Status: {affiliate.status}</p>
          <h1 className="font-heading italic text-5xl text-ink mb-4">Deine Bewerbung ist in Pruefung.</h1>
          <p className="font-body text-sm text-ink3 leading-relaxed">Du kannst dich bereits einloggen. Links und Provisionen werden erst aktiv, wenn dein Profil freigegeben ist.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">Affiliate Dashboard</p>
            <h1 className="font-heading italic text-[clamp(2.5rem,6vw,5rem)] text-ink leading-none">{affiliate.display_name}</h1>
          </div>
          <Link href="/shop" className="font-body text-xs tracking-[0.2em] uppercase text-ink3 hover:text-ink">Zum Shop</Link>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-6 py-10 space-y-8">
        <div className="grid md:grid-cols-4 gap-4">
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
            <div key={label} className="bg-paper2 border border-paper3 p-5">
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-ink3 mb-2">{label}</p>
              <p className="font-heading text-3xl text-ink break-words">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
          <div className="bg-ink text-paper p-6">
            <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">Dein Link</p>
            <CopyTextButton label="Affiliate-Link kopieren" value={referralUrl} className="font-body text-sm break-all text-left" />
          </div>
          <LinkGenerator />
        </div>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] gap-6 bg-ink text-paper p-6">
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

        <div className="bg-paper2 border border-paper3 p-6">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-2">Start Guide</p>
              <h2 className="font-heading text-3xl text-ink">So startest du sauber</h2>
            </div>
            <p className="font-body text-sm text-ink3 max-w-md leading-relaxed">
              Dein Ziel ist nicht, moeglichst laut zu verkaufen. Dein Ziel ist, den richtigen Menschen Blazed glaubwuerdig zu zeigen.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-px bg-paper3">
            {START_STEPS.map((step, index) => (
              <article key={step.title} className="bg-paper p-5 min-h-44">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-sage mb-4">0{index + 1}</p>
                <h3 className="font-heading text-2xl text-ink mb-2">{step.title}</h3>
                <p className="font-body text-xs leading-relaxed text-ink3">{step.body}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 grid md:grid-cols-3 gap-3">
            {CAPTION_IDEAS.map((caption) => (
              <div key={caption} className="bg-paper border border-paper3 p-4">
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan mb-2">Caption Idee</p>
                <p className="font-body text-sm leading-relaxed text-ink3">{caption}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
          <div>
            <h2 className="font-heading text-3xl text-ink mb-4">Provisionen</h2>
            <div className="border border-paper3 overflow-x-auto">
              <table className="w-full text-left font-body text-xs">
                <thead className="bg-paper2 text-ink3 uppercase tracking-[0.16em]">
                  <tr><th className="p-3">Order</th><th className="p-3">Level</th><th className="p-3">Basis</th><th className="p-3">Provision</th><th className="p-3">Status</th></tr>
                </thead>
                <tbody>
                  {commissions.rows.map((row) => (
                    <tr key={String(row.order_id)} className="border-t border-paper3">
                      <td className="p-3">{String(row.order_id)}</td>
                      <td className="p-3">{String(row.level)}</td>
                      <td className="p-3">{euro(String(row.commissionable_amount))}</td>
                      <td className="p-3">{euro(String(row.commission_amount))}</td>
                      <td className="p-3 uppercase">{String(row.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <h2 className="font-heading text-3xl text-ink mb-4">Werbemittel</h2>
            <div className="space-y-3">
              {assets.rows.map((asset) => (
                <a key={String(asset.file_url)} href={String(asset.file_url)} className="block border border-paper3 bg-paper2 p-4 hover:border-ink">
                  <p className="font-body text-[10px] tracking-[0.2em] uppercase text-tan">{String(asset.category)}</p>
                  <p className="font-heading text-xl text-ink">{String(asset.title)}</p>
                  {String(asset.description ?? "") && (
                    <p className="font-body text-xs text-ink3 leading-relaxed mt-1">{String(asset.description)}</p>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
