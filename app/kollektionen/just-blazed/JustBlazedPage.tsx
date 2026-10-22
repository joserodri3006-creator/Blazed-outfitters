'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WooProduct } from "@/lib/woocommerce";

const SUPA = "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters";

const CHAPTERS = [
  {
    id: "signal",
    number: "01",
    eyebrow: "The signal",
    title: "Du musst nichts erklären.",
    text: "JUST BLAZED. nimmt die Kultur aus dem Klischee. Kein Kostüm, kein Codewort für andere — nur ein klares Zeichen für dich selbst.",
    image: `${SUPA}/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg`,
    label: "NO EXPLANATION HOODIE",
    match: "No Explanation",
  },
  {
    id: "identity",
    number: "02",
    eyebrow: "The identity",
    title: "Dein Look spricht zuerst.",
    text: "Reduzierte Farben. Ein Detail, das bleibt. Ein Piece, das nicht um Aufmerksamkeit bittet — und sie trotzdem bekommt.",
    image: `${SUPA}/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Green_Front.jpg`,
    label: "SIGNATURE CREWNECK",
    match: "Signature",
  },
  {
    id: "everyday",
    number: "03",
    eyebrow: "The everyday",
    title: "Für jeden Weg, den du gehst.",
    text: "Die Haltung bleibt. Der Schnitt macht sie tragbar: Layering, Alltag, Nacht — dein Essential bewegt sich mit dir.",
    image: `${SUPA}/1f44d7f5-070f-4282-b14f-614d76503ec4/Marine_blue_Zip_hoodie_mit_Mode.jpg`,
    label: "ESSENTIAL ZIP HOODIE",
    match: "Essential",
  },
  {
    id: "focus",
    number: "04",
    eyebrow: "The focus",
    title: "Stay highly focused.",
    text: "Nicht alles muss gleichzeitig passieren. Dieses Piece ist für den Moment, in dem du deinen eigenen Takt wieder hörst.",
    image: `${SUPA}/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Front.jpg`,
    label: "FOCUS OVERSIZED TEE",
    match: "Focus",
  },
];

function findProduct(products: WooProduct[], match: string) {
  return products.find((p) => p.name.toLowerCase().includes(match.toLowerCase()));
}

export default function JustBlazedPage({ products }: { products: WooProduct[] }) {
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const observers = CHAPTERS.map((chapter, index) => {
      const element = document.getElementById(chapter.id);
      if (!element) return null;
      const observer = new IntersectionObserver(
        ([entry]) => entry.isIntersecting && setActive(index),
        { rootMargin: "-35% 0px -55% 0px" },
      );
      observer.observe(element);
      return observer;
    });
    return () => observers.forEach((observer) => observer?.disconnect());
  }, []);

  const jumpTo = (index: number) => {
    document.getElementById(CHAPTERS[index].id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="bg-[#090a09] text-[#f1eee6] overflow-hidden">
      {/* Opening scene — editorial typographic hero */}
      <section className="relative min-h-[100svh] flex flex-col border-b border-white/10 bg-[#121a0e] isolate">
        {/* Top bar: wordmark + eyebrow */}
        <div className="relative z-20 flex items-center justify-between px-6 md:px-10 pt-7">
          <span className="text-[10px] tracking-[.35em] uppercase text-white/55" style={{ fontFamily: "var(--font-col-body)" }}>
            Built for attitude,<br className="hidden md:block" /> made to stay.
          </span>
          <span className="text-[11px] tracking-[.4em] uppercase text-[#f1eee6]" style={{ fontFamily: "var(--font-col-heading)" }}>
            BLAZED
          </span>
        </div>

        {/* Stacked background wordmark — JUST / BLAZED. */}
        <div
          className="absolute inset-0 z-0 flex flex-col items-center justify-center select-none pointer-events-none"
          aria-hidden="true"
        >
          <span
            className="font-heading leading-[.78] tracking-[-.04em] text-[#2e3a1f]"
            style={{ fontFamily: "var(--font-col-heading)", fontSize: "clamp(5.5rem,19vw,15rem)" }}
          >
            JUST
          </span>
          <span
            className="font-heading leading-[.78] tracking-[-.04em] text-[#2e3a1f]"
            style={{ fontFamily: "var(--font-col-heading)", fontSize: "clamp(5.5rem,19vw,15rem)" }}
          >
            BLAZED.
          </span>
        </div>

        {/* Model card — hoodie back print as a framed editorial poster card,
            centered in front of the stacked wordmark (visible left/right/
            top/bottom around it, same composition idea as the reference). */}
        <div className="relative z-10 flex-1 flex items-end justify-center px-6">
          <div className="relative h-[54svh] md:h-[62svh] aspect-[3/5] rounded-t-[2.5rem] overflow-hidden ring-1 ring-[#c8f030]/40 shadow-[0_30px_80px_-20px_rgba(0,0,0,.75)]">
            <Image
              src={`${SUPA}/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg`}
              alt="JUST BLAZED. No Explanation Hoodie am Model, Rückenansicht"
              fill
              priority
              unoptimized
              sizes="(min-width: 768px) 34vw, 68vw"
              className="object-cover object-top"
            />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(9,10,9,.15)_0%,transparent_22%)]" />
          </div>
        </div>

        {/* Product callout — mid-right, Zara-style label */}
        <div className="hidden md:block absolute right-10 top-1/2 -translate-y-1/2 z-20 text-right">
          <p className="text-[9px] tracking-[.3em] uppercase text-white/70 mb-1" style={{ fontFamily: "var(--font-col-body)" }}>
            Hoodie with
          </p>
          <p className="text-[9px] tracking-[.3em] uppercase text-white/70" style={{ fontFamily: "var(--font-col-body)" }}>
            backprint
          </p>
          <div className="w-8 h-px bg-[#c8f030]/70 ml-auto mt-3" />
        </div>

        {/* Bottom bar: caption + CTA */}
        <div className="relative z-20 flex flex-col md:flex-row md:items-end md:justify-between gap-6 px-6 md:px-10 pb-10 md:pb-14">
          <div>
            <p className="text-[9px] tracking-[.4em] uppercase text-[#c8f030] mb-2" style={{ fontFamily: "var(--font-col-body)" }}>
              A. Streetwear
            </p>
            <p className="text-[10px] tracking-[.25em] uppercase text-white/50 max-w-xs" style={{ fontFamily: "var(--font-col-body)" }}>
              Boxy. Relaxed. No explanation.
            </p>
          </div>
          <button
            onClick={() => { setEntered(true); jumpTo(0); }}
            className="group inline-flex items-center justify-center gap-3 h-11 px-7 bg-[#c8f030] text-[#10150d] text-[10px] tracking-[.3em] uppercase font-bold hover:bg-white transition-colors w-fit"
          >
            {entered ? "Kollektion erkunden" : "Shop now"}
            <span className="leading-none group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      </section>


      {/* Guided route */}
      <div className="sticky top-0 z-30 bg-[#090a09]/90 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <span className="hidden sm:block text-[9px] tracking-[.35em] uppercase text-white/35">The collection / {String(active + 1).padStart(2, "0")}</span>
          <nav className="flex items-center gap-3 sm:gap-6 overflow-x-auto" aria-label="Kollektion Kapitel">
            {CHAPTERS.map((chapter, index) => (
              <button
                key={chapter.id}
                onClick={() => { setEntered(true); jumpTo(index); }}
                className={`shrink-0 text-[9px] tracking-[.25em] uppercase transition-colors ${active === index ? "text-[#c8f030]" : "text-white/35 hover:text-white/75"}`}
              >
                {chapter.number} <span className="hidden md:inline">— {chapter.eyebrow}</span>
              </button>
            ))}
          </nav>
          <span className="hidden lg:block text-[9px] tracking-[.25em] uppercase text-white/35">Scroll to enter</span>
        </div>
        <div className="h-px bg-[#c8f030] transition-all duration-500" style={{ width: `${((active + 1) / CHAPTERS.length) * 100}%` }} />
      </div>

      {/* Chapters */}
      <section className="max-w-7xl mx-auto px-6">
        {CHAPTERS.map((chapter, index) => {
          const product = findProduct(products, chapter.match);
          const reverse = index % 2 === 1;
          return (
            <article id={chapter.id} key={chapter.id} className="min-h-[90svh] py-20 md:py-32 grid md:grid-cols-2 gap-10 md:gap-24 items-center scroll-mt-16">
              <div
                className={`${reverse ? "md:order-2" : ""} relative aspect-[4/5] overflow-visible group ${reverse ? "md:-rotate-[0.7deg]" : "md:rotate-[0.7deg]"}`}
              >
                {/* Offset editorial frame — deliberately imperfect, like a printed lookbook spread. */}
                <div
                  className={`absolute -inset-2 border border-[#c8f030]/35 transition-transform duration-700 group-hover:translate-x-2 group-hover:-translate-y-2 ${reverse ? "-rotate-2" : "rotate-2"}`}
                  aria-hidden="true"
                />
                <div
                  className="absolute -inset-4 border border-white/10 transition-transform duration-700 group-hover:-translate-x-1 group-hover:translate-y-1"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 overflow-hidden bg-white/[.04]"
                  style={{ clipPath: "polygon(0 0, 94% 0, 100% 6%, 100% 100%, 6% 100%, 0 94%)" }}
                >
                  <Image src={chapter.image} alt={chapter.label} fill unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-1000 group-hover:scale-[1.07]" />
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(200,240,48,.12),transparent_32%,transparent_68%,rgba(0,0,0,.42))] mix-blend-screen" />
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/20" />
                </div>
                <div className="absolute -top-7 right-0 flex items-center gap-2 text-[8px] tracking-[.3em] uppercase text-white/30" aria-hidden="true">
                  <span className="w-8 h-px bg-[#c8f030]/60" />
                  JB / 2026
                </div>
                <div className="absolute -bottom-7 left-1 text-[8px] tracking-[.25em] uppercase text-white/30" aria-hidden="true">
                  Frankfurt / 50°06′N
                </div>
                <span className="absolute top-5 left-5 text-[9px] tracking-[.3em] uppercase bg-[#090a09]/80 px-3 py-2 text-white/75">{chapter.number} / 04</span>
                <span className="absolute bottom-5 left-5 text-[9px] tracking-[.25em] uppercase text-[#c8f030] drop-shadow-[0_1px_8px_rgba(0,0,0,.8)]">{chapter.label}</span>
              </div>
              <div className={`${reverse ? "md:order-1" : ""} max-w-md`}>
                <p className="text-[10px] tracking-[.45em] uppercase text-[#c8f030] mb-7">{chapter.eyebrow}</p>
                <h2 className="font-heading text-[clamp(2.8rem,6vw,6rem)] leading-[.9] tracking-[-.05em] mb-8">{chapter.title}</h2>
                <p className="font-body text-base md:text-lg text-white/55 leading-relaxed mb-10">{chapter.text}</p>
                {product ? (
                  <Link href={`/shop/${product.slug}`} className="inline-flex items-center gap-4 text-[10px] tracking-[.25em] uppercase border-b border-white/30 pb-3 hover:text-[#c8f030] hover:border-[#c8f030] transition-colors">
                    Piece entdecken <span>↗</span>
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-3 text-[10px] tracking-[.25em] uppercase text-white/30 border-b border-white/15 pb-3">Drop wird vorbereitet <span>·</span> bald verfügbar</span>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Closing / exclusivity */}
      <section className="relative border-t border-white/10 py-28 md:py-40 px-6 text-center bg-[#10150d]">
        <p className="text-[10px] tracking-[.5em] uppercase text-[#c8f030] mb-8">The first chapter</p>
        <h2 className="font-heading text-[clamp(3rem,8vw,8rem)] leading-[.82] tracking-[-.06em] max-w-4xl mx-auto mb-10">Nicht für alle.<br /><span className="text-[#c8f030]">Für dich.</span></h2>
        <p className="font-body text-white/55 max-w-md mx-auto leading-relaxed mb-12">Die Kollektion wird Schritt für Schritt freigeschaltet. Trag kein Statement, das dir gehört — trag eines, das du selbst setzt.</p>
        <Link href="/shop" className="inline-flex items-center justify-center h-12 px-9 bg-[#c8f030] text-[#10150d] text-[10px] tracking-[.3em] uppercase font-bold hover:bg-white transition-colors">Zum Shop</Link>
      </section>
    </main>
  );
}
