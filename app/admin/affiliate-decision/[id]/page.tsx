import Link from "next/link";
import { notFound } from "next/navigation";
import AdminDecisionForm from "@/app/components/affiliate/AdminDecisionForm";
import { affiliateById } from "@/lib/affiliate/service";
import { verifyAffiliateDecisionToken } from "@/lib/affiliate/utils";

export const dynamic = "force-dynamic";

export default async function AffiliateDecisionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string; decision?: string }>;
}) {
  const { id } = await params;
  const { token = "", decision = "active" } = await searchParams;
  if (!verifyAffiliateDecisionToken(id, token)) notFound();
  const affiliate = await affiliateById(id);
  if (!affiliate) notFound();
  const initialDecision = decision === "rejected" ? "rejected" : "active";

  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-paper2">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">Affiliate Entscheidung</p>
          <h1 className="font-heading italic text-[clamp(2.7rem,6vw,5rem)] leading-none text-ink">
            {affiliate.display_name}
          </h1>
          <p className="font-body text-sm text-ink3 mt-4">{affiliate.email}</p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-10 grid gap-6 md:grid-cols-[0.9fr_1.1fr] items-start">
        <div className="bg-paper2 border border-paper3 p-6">
          <p className="font-body text-[10px] tracking-[0.25em] uppercase text-sage mb-4">Bewerbungsdaten</p>
          <dl className="space-y-4 font-body text-sm">
            {[
              ["Name", `${affiliate.first_name} ${affiliate.last_name}`],
              ["Hauptkanal", affiliate.main_channel],
              ["Social", affiliate.social_url],
              ["Website", affiliate.website_url],
              ["Zielgruppe", affiliate.target_audience],
              ["Land", affiliate.country],
              ["Status", affiliate.status],
            ].filter(([, value]) => value).map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] tracking-[0.2em] uppercase text-ink3">{label}</dt>
                <dd className="text-ink break-words">{String(value)}</dd>
              </div>
            ))}
          </dl>
          <Link href="/admin/affiliates" className="mt-6 inline-flex font-body text-xs text-ink3 underline underline-offset-4 hover:text-ink">
            Zum Admin-Dashboard
          </Link>
        </div>
        <AdminDecisionForm id={id} token={token} initialDecision={initialDecision} />
      </section>
    </main>
  );
}
