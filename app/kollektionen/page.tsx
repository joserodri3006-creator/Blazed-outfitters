import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS } from "@/lib/collections";

export const metadata: Metadata = {
  title: { absolute: "Kollektionen – Blazed Outfitters | Cannabis Culture Streetwear" },
  description:
    "6 Kollektionen. Eine Haltung. Entdecke REDEFINED., Timeless, The Blazed Ritual, Crank Work Tattoo, Jasis.drama Collab & Community Collection von Blazed Outfitters.",
  alternates: { canonical: "https://blazedoutfitters.com/kollektionen" },
};

const BADGE_STYLES: Record<string, string> = {
  Newest:  "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab:  "bg-ink text-paper",
  Droplane:"bg-paper text-ink",
};

export default function Kollektionen() {
  const [hero, ...rest] = COLLECTIONS;

  return (
    <main className="flex-1 bg-ink">

      {/* ── Page header ─────────────────────────────────────────────── */}
      <section className="bg-ink text-paper pt-24 pb-16 px-6 text-center">
        <p
          className="text-[10px] tracking-[0.5em] uppercase mb-5"
          style={{ fontFamily: "var(--font-col-body)", color: "#B8A898" }}
        >
          Spring · Summer 2026
        </p>
        <h1
          className="text-[clamp(3.5rem,10vw,8rem)] leading-none font-extrabold text-paper mb-6"
          style={{ fontFamily: "var(--font-col-heading)" }}
        >
          Kollektionen
        </h1>
        <p
          className="text-sm text-paper/50 tracking-widest max-w-sm mx-auto"
          style={{ fontFamily: "var(--font-col-body)" }}
        >
          Jede Kollektion. Ein Kapitel.
        </p>
      </section>

      {/* ── Hero card — REDEFINED. full-width ───────────────────────── */}
      <div className="px-4 md:px-6 pb-3">
        <Link
          href={`/kollektionen/${hero.slug}`}
          className="relative group block w-full overflow-hidden bg-ink"
          style={{ aspectRatio: "21/9" }}
        >
          <Image
            src={hero.photo}
            alt={hero.name}
            fill
            priority
            sizes="100vw"
            className="object-contain bg-paper transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/40 to-transparent" />

          {/* Badge */}
          {hero.badge && (
            <span
              className={`absolute top-6 left-6 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[hero.badge] ?? "bg-paper text-ink"}`}
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              {hero.badge}
            </span>
          )}

          <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-14 max-w-2xl">
            <p
              className="text-[10px] tracking-[0.4em] uppercase text-paper/50 mb-4"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              01 — Kollektion
            </p>
            <h2
              className="text-[clamp(3rem,7vw,6rem)] leading-none font-extrabold text-paper mb-4"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              {hero.name}
            </h2>
            <p
              className="text-lg text-paper/70 mb-3 italic"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              {hero.tagline}
            </p>
            <p className="font-body text-sm text-paper/55 leading-relaxed mb-8 max-w-md">
              {hero.teaser}
            </p>
            <span
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-paper border-b border-paper/40 pb-1 w-fit group-hover:border-paper transition-colors duration-300"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Entdecken →
            </span>
          </div>
        </Link>
      </div>

      {/* ── 2×2 Grid ─────────────────────────────────────────────────── */}
      <div className="px-4 md:px-6 pb-3 grid grid-cols-1 md:grid-cols-2 gap-3">
        {rest.map((col, i) => (
          <Link
            key={col.slug}
            href={col.externalUrl ? col.externalUrl : `/kollektionen/${col.slug}`}
            {...(col.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="relative group block overflow-hidden bg-ink"
            style={{ aspectRatio: "4/5" }}
          >
            <Image
              src={col.photo}
              alt={col.name}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-contain bg-paper transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent group-hover:from-ink/90 transition-all duration-500" />

            {/* Badge */}
            {col.badge && (
              <span
                className={`absolute top-5 left-5 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? "bg-paper text-ink"}`}
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {col.badge}
              </span>
            )}

            <div className="absolute inset-0 flex flex-col justify-end p-7 md:p-8">
              <p
                className="text-[9px] tracking-[0.35em] uppercase text-paper/40 mb-3"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                0{i + 2} — Kollektion
              </p>
              <h2
                className="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-none font-bold text-paper mb-3 group-hover:text-paper transition-colors"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                {col.name}
              </h2>
              <p
                className="text-sm text-paper/60 italic mb-3"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {col.tagline}
              </p>
              <p className="font-body text-xs text-paper/45 leading-relaxed mb-6 max-w-[280px]">
                {col.teaser}
              </p>
              <span
                className="inline-flex items-center gap-2 text-[9px] tracking-[0.3em] uppercase text-paper/70 border-b border-paper/30 pb-0.5 w-fit group-hover:text-paper group-hover:border-paper transition-colors"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {col.externalUrl ? "Auf Droplane →" : "Entdecken →"}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* ── Coming Soon ───────────────────────────────────────────────── */}
      <section className="px-4 md:px-6 pb-6 mt-3">
        <div className="border border-paper/10 py-20 text-center">
          <p
            className="text-[9px] tracking-[0.5em] uppercase text-paper/30 mb-5"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            In Entwicklung
          </p>
          <h2
            className="text-[clamp(2rem,5vw,4rem)] font-bold text-paper/20 mb-4"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Coming Soon
          </h2>
          <p className="font-body text-sm text-paper/25">
            Neue Kollektionen werden angekündigt.
          </p>
        </div>
      </section>

      {/* ── Brand strip ───────────────────────────────────────────────── */}
      <section className="border-t border-paper/10 py-20 px-6 text-center">
        <blockquote
          className="text-[clamp(1.25rem,2.5vw,2rem)] text-paper/60 max-w-2xl mx-auto leading-relaxed mb-10"
          style={{ fontFamily: "var(--font-col-body)" }}
        >
          "Stay Blazed. Stay Low."
        </blockquote>
        <Link
          href="/shop"
          className="inline-flex items-center justify-center h-12 px-10 border border-paper/30 text-paper/70 font-body text-xs tracking-[0.25em] uppercase hover:bg-paper hover:text-ink transition-colors"
        >
          Alle Produkte ansehen
        </Link>
      </section>

    </main>
  );
}
