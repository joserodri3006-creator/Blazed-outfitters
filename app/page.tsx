import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "./components/NewsletterForm";
import LookbookGrid from "./components/LookbookGrid";
import { COLLECTIONS } from "@/lib/collections";
import { getProductsFiltered } from "@/lib/woocommerce";
import shopConfig from "@/shop.config";

const { seo } = shopConfig;

export const metadata: Metadata = {
  title: { absolute: `${shopConfig.name} – Cannabis Culture Streetwear aus Frankfurt` },
  description: "Premium Streetwear für Cannabis-Kultur. Hoodies, T-Shirts & Accessoires – nachhaltig, stylisch, mit Haltung. Kostenloser Versand in DE.",
  alternates: { canonical: seo.baseUrl },
};

const BADGE_STYLES: Record<string, string> = {
  Newest:  "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab:  "bg-paper/10 text-paper border border-paper/20",
  Droplane:"bg-paper text-ink",
};

export default async function Home() {
  const { products: hotProducts } = await getProductsFiltered({
    per_page: 4,
    orderby: "popularity",
    order: "desc",
  }).catch(() => ({ products: [], total: 0 }));

  const [hero, ...rest] = COLLECTIONS;
  const [col2, col3, col4, col5] = rest;

  return (
    <main className="flex-1 bg-ink">

      {/* ── MARY JANE 2026 BANNER ─────────────────────────────────────────── */}
      <Link
        href="/mary-jane-2026"
        className="block bg-[#0a0a0f] border-b border-[#c8f030]/20 hover:border-[#c8f030]/50 transition-colors group"
      >
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
            <span className="font-body text-[9px] tracking-[0.35em] uppercase text-[#c8f030]">
              11.–14. Juni 2026 · Messe Berlin
            </span>
            <span className="hidden sm:block w-px h-3 bg-[#c8f030]/20" />
            <span className="font-body text-xs text-[#f0f0e8]/80">
              <span className="text-[#c8f030] font-semibold">Blazed × Brandary</span>
              {" "}auf der Mary Jane Berlin
            </span>
          </div>
          <span className="font-body text-[9px] tracking-[0.25em] uppercase text-[#c8f030] group-hover:underline underline-offset-2 whitespace-nowrap">
            Mehr erfahren →
          </span>
        </div>
      </Link>

      {/* ── 01 HERO ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-ink">
        <Image
          src="/photos/hero.jpg"
          alt="Blazed Outfitters Spring 2026"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-32">
          <p
            className="text-[10px] tracking-[0.5em] uppercase text-paper/40 mb-8"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Frankfurt · Spring 2026
          </p>
          <h1
            className="text-[clamp(4rem,13vw,11rem)] leading-[0.85] font-extrabold text-paper mb-8 max-w-3xl"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Wear
            <br />
            your
            <br />
            <span className="text-sage">Mind.</span>
          </h1>
          <p className="font-body text-base md:text-lg text-paper/55 mb-12 max-w-xs">
            Cannabis Culture Streetwear.
            <br />
            Frankfurt.
          </p>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center h-14 px-12 bg-paper text-ink font-body text-xs tracking-[0.3em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Shop the Drop
            </Link>
            <Link
              href="/kollektionen"
              className="inline-flex items-center justify-center h-14 px-12 border border-paper/30 text-paper font-body text-xs tracking-[0.3em] uppercase hover:border-paper transition-colors"
            >
              Kollektionen →
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="font-body text-[9px] tracking-[0.3em] uppercase text-paper/25">Scroll</span>
          <div className="w-px h-10 bg-paper/20" aria-hidden="true" />
        </div>
      </section>

      {/* ── 02 SHOP BY KOLLEKTION ─────────────────────────────────────────── */}
      <section className="bg-ink pt-3 pb-3 px-3">
        <div className="max-w-7xl mx-auto">

          {/* Label */}
          <div className="flex items-end justify-between py-8 px-1">
            <p
              className="text-[10px] tracking-[0.5em] uppercase text-paper/30"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Shop by Kollektion
            </p>
            <Link
              href="/kollektionen"
              className="font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors"
            >
              Alle →
            </Link>
          </div>

          {/* Row 1: REDEFINED. full width */}
          <Link
            href={`/kollektionen/${hero.slug}`}
            className="group relative block w-full overflow-hidden mb-3"
            style={{ aspectRatio: "16/7" }}
          >
            <Image
              src={hero.photo}
              alt={hero.name}
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent" />
            {hero.badge && (
              <span
                className={`absolute top-5 left-5 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[hero.badge] ?? ""}`}
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {hero.badge}
              </span>
            )}
            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
              <h2
                className="text-[clamp(3rem,8vw,7rem)] font-extrabold text-paper leading-none mb-3"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                {hero.name}
              </h2>
              <p
                className="text-paper/50 text-sm italic mb-6"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {hero.tagline}
              </p>
              <span
                className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-paper border-b border-paper/40 pb-1 w-fit group-hover:border-paper transition-colors"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Entdecken →
              </span>
            </div>
          </Link>

          {/* Row 2: Timeless + Blazed Ritual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[col2, col3].map((col) => (
              <Link
                key={col.slug}
                href={`/kollektionen/${col.slug}`}
                className="group relative block overflow-hidden"
                style={{ aspectRatio: "4/3" }}
              >
                <Image
                  src={col.photo}
                  alt={col.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                {col.badge && (
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ""}`}
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2
                    className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold text-paper leading-none mb-2"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {col.name}
                  </h2>
                  <p
                    className="text-paper/45 text-xs italic mb-4"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.tagline}
                  </p>
                  <span
                    className="text-[9px] tracking-[0.3em] uppercase text-paper/60 border-b border-paper/25 pb-0.5 w-fit group-hover:text-paper group-hover:border-paper transition-colors"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    Entdecken →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Row 3: Crank Work Tattoo + Community */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[col4, col5].map((col) => (
              <Link
                key={col.slug}
                href={col.externalUrl ?? `/kollektionen/${col.slug}`}
                {...(col.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group relative block overflow-hidden"
                style={{ aspectRatio: "4/3" }}
              >
                <Image
                  src={col.photo}
                  alt={col.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                {col.badge && (
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ""}`}
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2
                    className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold text-paper leading-none mb-2"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {col.name}
                  </h2>
                  <p
                    className="text-paper/45 text-xs italic mb-4"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.tagline}
                  </p>
                  <span
                    className="text-[9px] tracking-[0.3em] uppercase text-paper/60 border-b border-paper/25 pb-0.5 w-fit group-hover:text-paper group-hover:border-paper transition-colors"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.externalUrl ? "Auf Droplane →" : "Entdecken →"}
                  </span>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>

      {/* ── 03 PICK YOUR STYLE ────────────────────────────────────────────── */}
      <section className="bg-paper py-3 px-3">
        <div className="max-w-7xl mx-auto">
          <p
            className="text-[10px] tracking-[0.5em] uppercase text-ink/30 py-8 px-1"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Pick Your Style
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Hoodies */}
            <Link
              href="/shop?tag=hoodies"
              className="group relative block overflow-hidden"
              style={{ aspectRatio: "3/4" }}
            >
              <Image
                src="/photos/thumb1.jpg"
                alt="Blazed Outfitters Hoodies"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p
                  className="text-[9px] tracking-[0.4em] uppercase text-paper/40 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Kategorie 01
                </p>
                <h2
                  className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-3"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  Hoodies
                </h2>
                <p className="font-body text-sm text-paper/50 mb-6">
                  Dein Daily Essential.
                </p>
                <span
                  className="inline-flex items-center gap-2 h-11 px-8 border border-paper/25 text-paper font-body text-[10px] tracking-[0.3em] uppercase w-fit group-hover:bg-paper group-hover:text-ink transition-colors"
                >
                  Jetzt shoppen →
                </span>
              </div>
            </Link>

            {/* T-Shirts */}
            <Link
              href="/shop?tag=t-shirts"
              className="group relative block overflow-hidden"
              style={{ aspectRatio: "3/4" }}
            >
              <Image
                src="/photos/thumb2.jpg"
                alt="Blazed Outfitters T-Shirts"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p
                  className="text-[9px] tracking-[0.4em] uppercase text-paper/40 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Kategorie 02
                </p>
                <h2
                  className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-3"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  T-Shirts
                </h2>
                <p className="font-body text-sm text-paper/50 mb-6">
                  Clean & Statement.
                </p>
                <span
                  className="inline-flex items-center gap-2 h-11 px-8 border border-paper/25 text-paper font-body text-[10px] tracking-[0.3em] uppercase w-fit group-hover:bg-paper group-hover:text-ink transition-colors"
                >
                  Jetzt shoppen →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 04 HOT RIGHT NOW ─────────────────────────────────────────────── */}
      {hotProducts.length > 0 && (
        <section className="bg-paper2 py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p
                  className="text-[10px] tracking-[0.5em] uppercase text-ink/30 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Gerade im Vibe
                </p>
                <h2
                  className="text-[clamp(2rem,5vw,4rem)] font-extrabold text-ink leading-none"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  Hot right now
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden sm:inline-flex font-body text-[10px] tracking-widest uppercase text-ink/40 hover:text-ink border-b border-ink/20 pb-0.5 transition-colors"
              >
                Alles shoppen →
              </Link>
            </div>

            {/* Mobile: horizontal scroll / Desktop: 4-col grid */}
            <div className="flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible" style={{ scrollbarWidth: "none" }}>
              {hotProducts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/shop/${p.slug}`}
                  className="group shrink-0 w-[220px] md:w-auto"
                >
                  <div className="relative overflow-hidden bg-ink/5 mb-3" style={{ aspectRatio: "3/4" }}>
                    {p.images[0] && (
                      <Image
                        src={p.images[0].src}
                        alt={p.images[0].alt || p.name}
                        fill
                        unoptimized
                        sizes="(min-width: 768px) 25vw, 220px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    {p.stock_status === "outofstock" && (
                      <div className="absolute inset-0 bg-ink/60 flex items-center justify-center">
                        <span className="font-body text-[10px] tracking-widest uppercase text-paper/60">Ausverkauft</span>
                      </div>
                    )}
                  </div>
                  <p className="font-body text-[9px] tracking-widest uppercase text-ink/40 mb-1">
                    {p.categories[0]?.name ?? "Blazed Outfitters"}
                  </p>
                  <p className="font-body text-sm text-ink leading-snug mb-1">{p.name}</p>
                  <p className="font-body text-sm text-sage font-medium">
                    {p.price ? `€${p.price}` : "—"}
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-10 text-center sm:hidden">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center h-11 px-8 border border-ink/30 text-ink font-body text-xs tracking-[0.25em] uppercase hover:bg-ink hover:text-paper transition-colors"
              >
                Alles shoppen →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── 05 BRAND STORY ───────────────────────────────────────────────── */}
      <section className="bg-ink">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">
          {/* Image */}
          <div className="relative min-h-[60vh] md:min-h-[70vh]">
            <Image
              src="/photos/editorial.jpg"
              alt="Blazed Outfitters editorial portrait"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Copy — light panel */}
          <div className="flex flex-col justify-center px-10 py-16 md:py-24 lg:px-16 bg-paper">
            <p
              className="text-[9px] tracking-[0.5em] uppercase text-ink/30 mb-8"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Wer wir sind
            </p>
            <h2
              className="text-[clamp(2.5rem,4vw,3.5rem)] font-extrabold text-ink leading-tight mb-8"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              Style over
              <br />
              Stereotypes
            </h2>

            <p className="font-body text-sm text-ink/60 leading-relaxed mb-10 max-w-sm">
              Cannabis-Kultur tragbar machen — ohne Klischees, mit Haltung. Kleidung, die nichts erklärt und nichts entschuldigt.
            </p>

            <ul className="space-y-5 mb-12">
              {[
                { label: "Qualität", body: "Jedes Stück für die Straße gemacht, nicht für den Schrank." },
                { label: "Haltung", body: "Blazed ist eine Bewegung, kein Label." },
              ].map((v) => (
                <li key={v.label} className="flex gap-4">
                  <span className="w-px bg-sage shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-body text-[10px] tracking-widest uppercase text-ink/50 mb-1">{v.label}</p>
                    <p className="font-body text-sm text-ink/45 leading-relaxed">{v.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/story"
              className="self-start inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-[0.3em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Unsere Story →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 06 LOOKBOOK ──────────────────────────────────────────────────── */}
      <section className="bg-ink py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p
                className="text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-4"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Lookbook — Spring 2026
              </p>
              <h2
                className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-none text-paper"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                The Vibe.
              </h2>
            </div>
            <Link
              href="/lookbook"
              className="hidden sm:inline-flex font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors"
            >
              Alle ansehen →
            </Link>
          </header>
          <LookbookGrid />
        </div>
      </section>

      {/* ── 07 NEWSLETTER ────────────────────────────────────────────────── */}
      <section className="bg-paper3 border-t border-ink/5 py-24 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p
            className="text-[9px] tracking-[0.5em] uppercase text-ink/30 mb-6"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Inner Circle
          </p>
          <h2
            className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold text-ink mb-4 leading-tight"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Sei dabei.
          </h2>
          <p className="font-body text-sm text-ink/50 mb-10">
            Drops. Deals. Kein Spam.
            <br />
            15% Rabatt auf deine erste Bestellung.
          </p>
          <NewsletterForm />
          <p className="font-body text-[10px] text-ink/25 mt-5 tracking-wide">
            Jederzeit abmeldbar.
          </p>
        </div>
      </section>

    </main>
  );
}
