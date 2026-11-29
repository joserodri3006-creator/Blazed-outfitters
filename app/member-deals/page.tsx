import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { getMemberDeals } from "@/lib/woocommerce";
import type { WooProduct } from "@/lib/woocommerce";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Member Deals – Blazed Outfitters",
  description: "Kuratierte Member Deals für deinen Alltag – ausgewählte Pieces, Accessoires und Essentials über Blazed Outfitters.",
  alternates: { canonical: "https://blazedoutfitters.com/member-deals" },
};

const MEMBER_DEALS_COOKIE = "blazed_member_deals_access";
const MEMBER_DEALS_PASSWORD = process.env.MEMBER_DEALS_PASSWORD ?? "bo2026";

async function unlockMemberDeals(formData: FormData) {
  "use server";

  const submittedPassword = String(formData.get("password") ?? "");
  if (submittedPassword !== MEMBER_DEALS_PASSWORD) redirect("/member-deals?error=1");

  const cookieStore = await cookies();
  cookieStore.set(MEMBER_DEALS_COOKIE, "granted", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/member-deals",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/member-deals");
}

function PasswordGate({ hasError }: { hasError: boolean }) {
  return (
    <main className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#0a0f0c] px-6 py-20 text-[#f4f0e8]">
      <section className="w-full max-w-md border border-white/10 bg-[#151b17] p-8 sm:p-10">
        <p className="mb-5 font-body text-[10px] uppercase tracking-[0.38em] text-[#c8f030]">Private Selection</p>
        <h1 className="font-heading text-5xl leading-none">Member<br /><span className="text-[#c8f030]">Deals.</span></h1>
        <p className="mt-6 font-body text-sm leading-relaxed text-[#a7afa7]">Diese Auswahl ist nur mit Kennwort zugänglich.</p>
        <form action={unlockMemberDeals} className="mt-8 space-y-4">
          <label htmlFor="member-deals-password" className="block font-body text-[10px] uppercase tracking-[0.2em] text-[#8d978d]">Kennwort</label>
          <input id="member-deals-password" name="password" type="password" autoComplete="current-password" required className="w-full border border-white/15 bg-[#0a0f0c] px-4 py-3 font-body text-sm text-[#f4f0e8] outline-none focus:border-[#c8f030]" />
          {hasError && <p className="font-body text-xs text-[#e58f8f]">Das Kennwort ist nicht korrekt.</p>}
          <button type="submit" className="w-full bg-[#c8f030] px-4 py-3 font-body text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0a0a0f] transition-colors hover:bg-[#e0ff72]">Auswahl öffnen</button>
        </form>
      </section>
    </main>
  );
}

function DealCard({ product, index }: { product: WooProduct; index: number }) {
  const href = product.affiliate_url || "https://www.amazon.de/";
  const category = product.tags[0]?.name || "Member Selection";

  return (
    <article
      className="group relative overflow-hidden border border-white/10 bg-[#151b17] transition-all duration-500 hover:-translate-y-1 hover:border-[#c8f030]/60 hover:shadow-[0_20px_60px_rgba(0,0,0,0.32)]"
      style={{ animation: `fadeInUp 0.5s ease ${index * 70}ms both` }}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#202820]">
        {product.images[0]?.src ? (
          <Image
            src={product.images[0].src}
            alt={product.images[0].alt || product.name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-contain p-8 transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_40%,#415744_0,#202820_60%,#151b17_100%)]">
            <span className="font-heading text-6xl text-[#c8f030]/20">B/</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#151b17]/80 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 border border-[#c8f030]/50 bg-[#151b17]/80 px-3 py-1 font-body text-[9px] uppercase tracking-[0.22em] text-[#c8f030] backdrop-blur-sm">
          Member Deal
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <p className="mb-2 font-body text-[9px] uppercase tracking-[0.25em] text-[#b8a040]">{category}</p>
        <h2 className="font-heading text-2xl leading-tight text-[#f4f0e8]">{product.name}</h2>
        {product.short_description && (
          <p className="mt-3 line-clamp-2 font-body text-xs leading-relaxed text-[#a7afa7]">{product.short_description}</p>
        )}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <span className="font-body text-[10px] uppercase tracking-[0.18em] text-[#8d978d]">Ausgewählt für dich</span>
          <a
            href={href}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#c8f030] px-4 py-2.5 font-body text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0a0a0f] transition-colors hover:bg-[#e0ff72]"
          >
            Deal ansehen <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}

export default async function MemberDealsPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const cookieStore = await cookies();
  if (cookieStore.get(MEMBER_DEALS_COOKIE)?.value !== "granted") {
    const params = await searchParams;
    return <PasswordGate hasError={params.error === "1"} />;
  }

  const deals = await getMemberDeals().catch(() => [] as WooProduct[]);

  return (
    <main className="flex-1 bg-[#0a0f0c] text-[#f4f0e8]">
      <section className="relative overflow-hidden border-b border-white/10 px-6 py-20 sm:py-28">
        <div className="pointer-events-none absolute -right-24 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#c8f030]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 left-1/4 h-96 w-96 rounded-full bg-[#38513e]/40 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-5 font-body text-[10px] uppercase tracking-[0.38em] text-[#c8f030]">The Blazed Edit · Private Selection</p>
            <h1 className="font-heading text-[clamp(3.4rem,9vw,7.5rem)] leading-[0.86] tracking-[-0.04em] text-[#f4f0e8]">Member<br /><span className="text-[#c8f030]">Deals.</span></h1>
            <p className="mt-8 max-w-xl font-body text-sm leading-7 text-[#a7afa7] sm:text-base">
              Eine kuratierte Auswahl an Essentials, Accessoires und Pieces, die zu deinem Blazed-Style passen. Nicht laut. Nicht beliebig. Nur Dinge, die wir selbst feiern.
            </p>
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-6 font-body text-[10px] uppercase tracking-[0.2em] text-[#8d978d]">
            <span className="border-l-2 border-[#c8f030] pl-3">Exklusiv kuratiert</span>
            <span>Neue Picks · laufend ergänzt</span>
            <Link href="/shop" className="text-[#f4f0e8] underline decoration-[#c8f030] underline-offset-4 hover:text-[#c8f030]">Zur Kollektion →</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-14 sm:py-20">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-body text-[9px] uppercase tracking-[0.3em] text-[#b8a040]">Selected for the inner circle</p>
            <h2 className="mt-2 font-heading text-4xl text-[#f4f0e8]">Deine nächste Entdeckung</h2>
          </div>
          <p className="max-w-xs font-body text-xs leading-relaxed text-[#8d978d]">Deals und Empfehlungen von ausgewählten Partnern – direkt zur jeweiligen Angebotsseite.</p>
        </div>

        {deals.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {deals.map((product, index) => <DealCard key={product.slug} product={product} index={index} />)}
          </div>
        ) : (
          <div className="border border-white/10 bg-[#151b17] px-6 py-20 text-center">
            <p className="font-heading text-3xl text-[#f4f0e8]">Bald für dich bereit.</p>
            <p className="mx-auto mt-3 max-w-md font-body text-sm leading-relaxed text-[#8d978d]">Wir kuratieren gerade die nächste Auswahl. Schau bald wieder vorbei.</p>
          </div>
        )}
      </section>

      <section className="border-t border-white/10 bg-[#111812] px-6 py-10">
        <p className="mx-auto max-w-3xl text-center font-body text-[10px] leading-relaxed text-[#6f796f]">
          Transparenz: Einige Links auf dieser Seite sind Affiliate-Links. Wenn du über einen solchen Link kaufst, kann Blazed Outfitters eine Provision erhalten. Für dich ändert sich der Preis dadurch nicht.
        </p>
      </section>
    </main>
  );
}
