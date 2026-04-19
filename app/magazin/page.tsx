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
      <section className="bg-ink border-b border-paper/10 overflow-hidden">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 min-h-[80vh]">

          {/* Text column */}
          <div className="flex flex-col justify-center px-6 md:px-12 py-24 order-2 md:order-1">
            <p
              className="text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-8"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Blazed Outfitters — Editorial
            </p>
            <h1
              className="text-[clamp(3rem,7vw,6.5rem)] leading-none font-extrabold text-paper mb-8"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              The Blazed
              <br />
              <span className="text-sage">Lifestyle.</span>
            </h1>
            <p
              className="text-sm text-paper/45 tracking-widest mb-12 max-w-xs"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Trends, Kultur &amp; Community
            </p>

            {/* Category pills */}
            <div className="flex flex-wrap gap-3">
              {["420 Lifestyle", "Cannabis Merch", "Community"].map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 border border-paper/15 font-body text-[10px] tracking-[0.3em] uppercase text-paper/40"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Magazine cover image */}
          <div className="relative order-1 md:order-2 min-h-[55vw] md:min-h-0">
            <Image
              src="/photos/magazin-cover.jpg"
              alt="Blazed Outfitters Lifestyle Magazin Cover – Spring 2026"
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover object-top"
            />
            {/* Subtle fade into the dark bg on desktop */}
            <div className="absolute inset-0 hidden md:block bg-gradient-to-r from-ink/30 via-transparent to-transparent pointer-events-none" />
          </div>

        </div>
      </section>

      {/* ── Filter + Grid ───────────────────────────────────────────────── */}
      <MagazinFilter articles={ARTICLES} />

    </main>
  );
}
