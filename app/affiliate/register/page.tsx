import AffiliateRegisterForm from "@/app/components/affiliate/AffiliateRegisterForm";

export const dynamic = "force-dynamic";

export default async function AffiliateRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ ref_aff?: string }>;
}) {
  const params = await searchParams;
  return (
    <main className="flex-1 bg-paper">
      <section className="border-b border-paper3 bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-3">Blazed Affiliate System</p>
          <h1 className="font-heading italic text-[clamp(3rem,8vw,6rem)] leading-none">Creator, Partner, Community.</h1>
          <p className="font-body text-sm text-paper/70 max-w-xl mt-5 leading-relaxed">
            Bewirb dich fuer das invite-first Affiliate-Programm und erhalte nach Freigabe deinen Link, Rabattcode und dein Dashboard.
          </p>
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 py-12">
        <AffiliateRegisterForm referrerSlug={params.ref_aff} />
      </section>
    </main>
  );
}
