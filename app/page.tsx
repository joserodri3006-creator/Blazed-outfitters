import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "./components/NewsletterForm";
import { COLLECTIONS } from "@/lib/collections";

export const metadata: Metadata = {
  title: { absolute: "Blazed Outfitters – Cannabis Culture Streetwear aus Frankfurt" },
  description: "Premium Streetwear für Cannabis-Kultur. Hoodies, T-Shirts & Accessoires – nachhaltig, stylisch, mit Haltung. Kostenloser Versand in DE.",
  alternates: { canonical: "https://blazedoutfitters.com" },
};
import LookbookGrid from "./components/LookbookGrid";
import ProductGrid from "./components/ProductGrid";
import { getProducts } from "@/lib/woocommerce";

const BRAND_VALUES = [
  { label: "Authentizität", body: "Wir sagen was wir meinen — und tragen was wir glauben." },
  { label: "Qualität", body: "Jedes Stück ist für die Straße gemacht, nicht für den Schrank." },
  { label: "Haltung", body: "Mode ohne Aussage ist Lärm. Wir bevorzugen Stille mit Kraft." },
  { label: "Community", body: "Blazed ist eine Bewegung, kein Label." },
];

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function Home() {
  const products = await getProducts();

  return (
    <main className="flex-1">

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="relative min-h-[90vh] bg-paper2 flex flex-col items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 80%, #D5CCC0 0%, transparent 50%), radial-gradient(circle at 80% 20%, #B8A898 0%, transparent 50%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-10 lg:gap-16">
          {/* Copy */}
          <div className="flex-1 text-center lg:text-left">
            <p className="font-body text-xs tracking-[0.3em] uppercase text-ink3 mb-8">
              Frankfurt · Spring 2026
            </p>
            <h1 className="font-heading text-[clamp(3.5rem,10vw,8rem)] leading-[0.9] tracking-tight text-ink mb-10">
              Wear your
              <br />
              <em className="not-italic text-sage">Mind.</em>
            </h1>
            <p className="font-body text-base text-ink3 max-w-sm mx-auto lg:mx-0 leading-relaxed mb-12">
              Streetwear für Menschen mit Haltung.
              <br />
              Nicht laut — überzeugt.
            </p>
            <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
              >
                Shop the Collection
              </Link>
              <Link
                href="/lookbook"
                className="inline-flex items-center justify-center h-12 px-10 border border-ink text-ink font-body text-xs tracking-widest uppercase hover:bg-paper3 transition-colors"
              >
                View Lookbook
              </Link>
            </div>
          </div>

          {/* Hero image collage */}
          <div className="flex-1 w-full max-w-lg lg:max-w-none">
            {/* Main image */}
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-paper3 mb-3">
              <Image
                src="/photos/hero.jpg"
                alt="Blazed Outfitters Spring 2026 main look"
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
                priority
              />
            </div>
            {/* Thumbnails */}
            <div className="grid grid-cols-3 gap-3">
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb1.jpg"
                  alt="Blazed Outfitters look 1"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb2.jpg"
                  alt="Blazed Outfitters look 2"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-square overflow-hidden bg-paper3">
                <Image
                  src="/photos/thumb3.jpg"
                  alt="Blazed Outfitters look 3"
                  fill
                  sizes="(min-width: 1024px) 13vw, 30vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink3">
          <span className="font-body text-[10px] tracking-[0.25em] uppercase">Scroll</span>
          <div className="w-px h-10 bg-tan" aria-hidden="true" />
        </div>
      </section>

      {/* ── Product Grid ───────────────────────────────────────────────── */}
      <section className="bg-paper" style={{ padding: "80px 80px" }}>
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">
                Spring 2026
              </p>
              <h2 className="font-heading text-3xl text-ink">Die Kollektion</h2>
            </div>
            <Link
              href="/shop"
              className="hidden sm:inline-flex font-body text-xs tracking-widest uppercase text-ink3 hover:text-ink border-b border-ink3 pb-0.5 transition-colors"
            >
              Alle anzeigen
            </Link>
          </header>

          <ProductGrid initialProducts={products} />
        </div>
      </section>

      {/* ── Editorial Split ────────────────────────────────────────────── */}
      <section className="bg-paper2 border-y border-paper3">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">
          {/* Left: full-height image */}
          <div className="relative min-h-[60vh] md:min-h-[80vh] bg-paper3">
            <Image
              src="/photos/editorial.jpg"
              alt="Blazed Outfitters editorial portrait"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Right: copy */}
          <div className="flex flex-col justify-center px-10 py-16 md:py-24 lg:px-20">
            <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-6">
              Wer wir sind
            </p>
            <h2 className="font-heading text-[clamp(2rem,4vw,3.5rem)] leading-tight text-ink mb-8">
              Style over
              <br />
              Stereotypes
            </h2>

            <p className="font-body text-sm text-ink3 leading-relaxed mb-8 max-w-sm">
              Wir machen Cannabis-Kultur tragbar – ohne Klischees, mit Haltung. Unsere Kleidung ist
              das Vokabular für eine Kultur, die bisher keine Stimme in der Mode hatte.
            </p>

            <ul className="space-y-6 mb-12">
              {BRAND_VALUES.map((v) => (
                <li key={v.label} className="flex gap-4">
                  <span className="w-px bg-tan shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-body text-xs tracking-widest uppercase text-ink mb-1">
                      {v.label}
                    </p>
                    <p className="font-body text-sm text-ink3 leading-relaxed">{v.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/story"
              className="self-start inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
            >
              Unsere Story
            </Link>
          </div>
        </div>
      </section>

      {/* ── Editorial Cards ────────────────────────────────────────────── */}
      <section className="bg-paper border-y border-paper3 py-20 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
          {[
            {
              issue: "No. 01",
              title: "No Noise",
              excerpt: "Bewusster Ausdruck ohne Lautstärke. Kleidung die für sich selbst spricht.",
              photo: "/photos/thumb2.jpg",
              photoAlt: "Highly focused night city",
            },
            {
              issue: "No. 02",
              title: "Just Presence",
              excerpt: "Cannabis-Kultur modern interpretiert — ohne Klischees, ohne Provokation.",
              photo: "/photos/thumb3.jpg",
              photoAlt: "420 lifestyle woman street",
            },
            {
              issue: "No. 03",
              title: "Community",
              excerpt: "Eine Bewegung von Menschen mit Haltung. Getragen aus Überzeugung.",
              photo: "/photos/thumb1.jpg",
              photoAlt: "Good Vibes graffiti wall",
            },
          ].map((story) => (
            <article key={story.issue} className="group cursor-pointer">
              <div className="relative aspect-[3/4] bg-paper3 mb-6 overflow-hidden">
                <Image
                  src={story.photo}
                  alt={story.photoAlt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-2">
                {story.issue}
              </p>
              <h2 className="font-heading text-2xl text-ink mb-3 group-hover:text-sage transition-colors">
                {story.title}
              </h2>
              <p className="font-body text-sm text-ink3 leading-relaxed">{story.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Featured Collection Spotlight ─────────────────────────────── */}
      {(() => {
        const featured = COLLECTIONS[0]; // REDEFINED.
        return (
          <section className="bg-ink overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 pt-20 pb-4">
              <p className="font-body text-[10px] tracking-[0.4em] uppercase text-tan mb-3">
                Featured Collection
              </p>
              <div className="flex items-end justify-between mb-10">
                <h2
                  className="text-[clamp(2.5rem,7vw,6rem)] leading-none font-extrabold text-paper"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  {featured.name}
                </h2>
                <Link
                  href={`/kollektionen/${featured.slug}`}
                  className="hidden sm:inline-flex font-body text-xs tracking-widest uppercase text-tan hover:text-paper border-b border-tan pb-0.5 transition-colors shrink-0 ml-6"
                >
                  Kollektion entdecken →
                </Link>
              </div>
            </div>

            {/* Wide hero image */}
            <Link href={`/kollektionen/${featured.slug}`} className="group block relative w-full overflow-hidden" style={{ aspectRatio: "21/9" }}>
              <Image
                src={featured.photo}
                alt={featured.name}
                fill
                sizes="100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink/70 to-transparent" />
              <div className="absolute bottom-10 left-6 md:left-10">
                <p
                  className="text-paper/60 italic text-lg mb-2"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  {featured.tagline}
                </p>
                <p className="font-body text-sm text-paper/45 max-w-xs">{featured.teaser}</p>
              </div>
            </Link>

            {/* Horizontal scroller — all collections */}
            <div className="px-6 py-10">
              <p className="font-body text-[10px] tracking-[0.35em] uppercase text-tan mb-6">
                Alle Kollektionen
              </p>
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none" style={{ scrollbarWidth: "none" }}>
                {COLLECTIONS.map((col) => (
                  <Link
                    key={col.slug}
                    href={col.externalUrl ?? `/kollektionen/${col.slug}`}
                    {...(col.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group relative shrink-0 overflow-hidden bg-paper/5"
                    style={{ width: 180, aspectRatio: "3/4" }}
                  >
                    <Image
                      src={col.photo}
                      alt={col.name}
                      fill
                      sizes="180px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-ink/50 group-hover:bg-ink/65 transition-colors" />
                    {col.badge && (
                      <span className="absolute top-3 left-3 bg-sage text-paper text-[8px] tracking-widest uppercase px-2 py-0.5 font-body">
                        {col.badge}
                      </span>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p
                        className="text-xs font-bold text-paper leading-tight"
                        style={{ fontFamily: "var(--font-col-heading)" }}
                      >
                        {col.name}
                      </p>
                      <p className="font-body text-[9px] text-paper/50 mt-1 truncate">{col.tagline}</p>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="mt-8 text-center sm:text-left">
                <Link
                  href="/kollektionen"
                  className="inline-flex items-center justify-center h-11 px-8 border border-paper/20 text-paper/70 font-body text-xs tracking-[0.25em] uppercase hover:bg-paper hover:text-ink transition-colors"
                >
                  Alle Kollektionen entdecken →
                </Link>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ── Lookbook Grid ──────────────────────────────────────────────── */}
      <section className="bg-ink py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">
                Spring 2026
              </p>
              <h2 className="font-heading italic text-[clamp(3rem,6vw,5.5rem)] leading-none text-paper">
                The Collection
              </h2>
            </div>
            <Link
              href="/lookbook"
              className="hidden sm:inline-flex font-body text-xs tracking-widest uppercase text-tan hover:text-paper border-b border-tan pb-0.5 transition-colors"
            >
              Alle ansehen
            </Link>
          </header>

          <LookbookGrid />
        </div>
      </section>

      {/* ── Philosophy Quote ───────────────────────────────────────────── */}
      <section className="bg-ink text-paper py-24 px-6 text-center">
        <p className="font-body text-xs tracking-[0.3em] uppercase text-tan mb-6">
          Our Philosophy
        </p>
        <blockquote className="font-heading text-[clamp(1.75rem,4vw,3rem)] max-w-3xl mx-auto leading-snug">
          "Stay Blazed. Stay Low."
        </blockquote>
      </section>

      {/* ── Newsletter ─────────────────────────────────────────────────── */}
      <section className="bg-ink text-paper border-t border-ink3/40 py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-5">
            Exklusiv
          </p>
          <h2 className="font-heading text-[clamp(2rem,5vw,3.5rem)] mb-4">
            Join the inner circle.
          </h2>
          <p className="font-body text-sm text-ink3 mb-10">
            Neue Drops, 15% Rabatt auf erste Bestellung.
          </p>
          <NewsletterForm />
          <p className="font-body text-[10px] text-ink3 mt-5 tracking-wide">
            Kein Spam. Jederzeit abmeldbar.
          </p>
        </div>
      </section>

    </main>
  );
}
