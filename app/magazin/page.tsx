import type { Metadata } from "next";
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
  },
};

export default function MagazinPage() {
  return (
    <main className="flex-1 bg-ink text-paper">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="bg-ink border-b border-paper/10 pt-24 pb-16 px-6 text-center">
        <p
          className="text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-5"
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
          Lifestyle.
        </h1>
        <p
          className="text-sm text-paper/45 tracking-widest max-w-xs mx-auto"
          style={{ fontFamily: "var(--font-col-body)" }}
        >
          Trends, Kultur &amp; Community
        </p>
      </section>

      {/* ── Filter + Grid ───────────────────────────────────────────────── */}
      <MagazinFilter articles={ARTICLES} />

    </main>
  );
}
