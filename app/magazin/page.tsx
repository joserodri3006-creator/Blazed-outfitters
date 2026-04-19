import type { Metadata } from "next";
import Image from "next/image";
import { ARTICLES } from "@/lib/magazin";
import MagazinFilter from "@/app/components/MagazinFilter";

export const metadata: Metadata = {
  title: { absolute: "Magazin – Blazed Outfitters | Lifestyle, Mode & Cannabis Kultur" },
  description:
    "Trends, Kultur & Community: Das Blazed Outfitters Magazin über 420 Lifestyle, nachhaltige Mode, Grow-Tipps und die Cannabis-Szene.",
  alternates: { canonical: "https://blazedoutfitters.com/magazin" },
  openGraph: {
    type: "website",
    url: "https://blazedoutfitters.com/magazin",
    title: "Magazin – Blazed Outfitters",
    description: "Trends, Kultur & Community: Das Blazed Outfitters Magazin.",
    images: [{ url: "/photos/magazin-cover.jpg", alt: "Blazed Outfitters Lifestyle Magazin" }],
  },
};

export default function MagazinPage() {
  return (
    <main className="flex-1 bg-ink text-paper">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[85vh] flex items-end overflow-hidden">
        <Image
          src="/photos/magazin-cover.jpg"
          alt="Blazed Outfitters Lifestyle Magazin Cover"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Gradient: fade top to ink (white area of cover), reveal middle, darken bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-ink/20 to-ink/85" />
        {/* Left vignette for text legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-16 md:pb-24">
          <p
            className="text-[10px] tracking-[0.5em] uppercase text-paper/40 mb-6"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Blazed Outfitters — Editorial
          </p>
          <h1
            className="text-[clamp(3.5rem,10vw,8rem)] leading-none font-extrabold text-paper mb-6"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            The Blazed
            <br />
            <span className="text-sage">Lifestyle.</span>
          </h1>
          <p
            className="text-sm text-paper/50 tracking-widest mb-10"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Trends, Kultur &amp; Community
          </p>
          <div className="flex flex-wrap gap-3">
            {["420 Lifestyle", "Cannabis Merch", "Community"].map((tag) => (
              <span
                key={tag}
                className="px-4 py-1.5 border border-paper/20 font-body text-[10px] tracking-[0.3em] uppercase text-paper/50"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 right-8 flex flex-col items-center gap-2">
          <span className="font-body text-[9px] tracking-[0.3em] uppercase text-paper/25">Scroll</span>
          <div className="w-px h-8 bg-paper/15" aria-hidden="true" />
        </div>
      </section>

      {/* ── Filter + Grid ───────────────────────────────────────────────── */}
      <MagazinFilter articles={ARTICLES} />

    </main>
  );
}
