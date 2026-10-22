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
    text: "JUST BLAZED. nimmt die Kultur aus dem Klischee. Kein Kostüm, kein Codewort für andere, nur ein klares Zeichen für dich selbst.",
    image: `${SUPA}/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg`,
    label: "NO EXPLANATION HOODIE",
    match: "No Explanation",
  },
  {
    id: "identity",
    number: "02",
    eyebrow: "The identity",
    title: "Dein Look spricht zuerst.",
    text: "Reduzierte Farben. Ein Detail, das bleibt. Ein Piece, das nicht um Aufmerksamkeit bittet und sie trotzdem bekommt.",
    image: `${SUPA}/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Green_Front.jpg`,
    label: "SIGNATURE CREWNECK",
    match: "Signature",
  },
  {
    id: "everyday",
    number: "03",
    eyebrow: "The everyday",
    title: "Für jeden Weg, den du gehst.",
    text: "Die Haltung bleibt. Der Schnitt macht sie tragbar: Layering, Alltag, Nacht, dein Essential bewegt sich mit dir.",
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
    <main className="bg-[#eee9df] text-[#20261d] overflow-hidden">
      {/* Typographic opening */}
      <section className="relative min-h-[92svh] flex flex-col justify-between border-b border-[#20261d]/15 bg-[#eee9df] px-6 md:px-12 py-7 md:py-10">
        <div className="flex items-start justify-between text-[10px] tracking-[.32em] uppercase text-[#20261d]/55" style={{ fontFamily: "var(--font-col-body)" }}>
          <span>Blazed Outfitters<br />Frankfurt</span>
          <span className="text-right">Collection 01<br />2026</span>
        </div>

        <div className="relative flex flex-1 flex-col justify-center py-16 md:py-20">
          <p className="mb-8 text-[10px] tracking-[.48em] uppercase text-[#68755b]" style={{ fontFamily: "var(--font-col-body)" }}>
            A collection about attitude
          </p>
          <h1 className="select-none text-[clamp(4.2rem,15vw,14rem)] leading-[.76] tracking-[-.09em] uppercase text-[#20261d]" style={{ fontFamily: "var(--font-col-heading)" }}>
            JUST<br />BLAZED.
          </h1>
          <div className="mt-12 flex max-w-3xl flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-md text-base leading-relaxed text-[#20261d]/65 md:text-lg" style={{ fontFamily: "var(--font-col-body)" }}>
              Klare Formen. Starke Statements. Eine Streetwear Kollektion für Menschen, die ihren eigenen Weg gehen.
            </p>
            <button
              onClick={() => { setEntered(true); jumpTo(0); }}
              className="group inline-flex w-fit items-center gap-4 border-b border-[#20261d]/45 pb-3 text-[10px] tracking-[.3em] uppercase text-[#20261d] transition-colors hover:border-[#68755b] hover:text-[#68755b]"
            >
              Kollektion entdecken
              <span className="text-lg leading-none transition-transform group-hover:translate-y-1">↓</span>
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between border-t border-[#20261d]/15 pt-5 text-[9px] tracking-[.3em] uppercase text-[#20261d]/50" style={{ fontFamily: "var(--font-col-body)" }}>
          <span>No explanation<br />Just attitude</span>
          <span className="text-right">Your style<br />Your rules</span>
        </div>
      </section>


      {/* Guided route */}
      <div className="sticky top-0 z-30 border-b border-[#20261d]/15 bg-[#eee9df]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
          <span className="hidden text-[9px] tracking-[.35em] uppercase text-[#20261d]/45 sm:block">The collection / {String(active + 1).padStart(2, "0")}</span>
          <nav className="flex items-center gap-3 overflow-x-auto sm:gap-6" aria-label="Kollektion Kapitel">
            {CHAPTERS.map((chapter, index) => (
              <button
                key={chapter.id}
                onClick={() => { setEntered(true); jumpTo(index); }}
                className={`shrink-0 text-[9px] tracking-[.25em] uppercase transition-colors ${active === index ? "text-[#68755b]" : "text-[#20261d]/40 hover:text-[#20261d]"}`}
              >
                {chapter.number} <span className="hidden md:inline">  {chapter.eyebrow}</span>
              </button>
            ))}
          </nav>
          <span className="hidden text-[9px] tracking-[.25em] uppercase text-[#20261d]/40 lg:block">Scroll to enter</span>
        </div>
        <div className="h-px bg-[#68755b] transition-all duration-500" style={{ width: `${((active + 1) / CHAPTERS.length) * 100}%` }} />
      </div>

      {/* Chapters */}
      <section className="mx-auto max-w-7xl px-6">
        {CHAPTERS.map((chapter, index) => {
          const product = findProduct(products, chapter.match);
          const reverse = index % 2 === 1;
          return (
            <article id={chapter.id} key={chapter.id} className="grid min-h-[90svh] scroll-mt-16 items-center gap-10 border-b border-[#20261d]/12 py-20 md:grid-cols-2 md:gap-24 md:py-32">
              <div
                className={`${reverse ? "md:order-2" : ""} group relative aspect-[4/5] overflow-visible ${reverse ? "md:-rotate-[0.7deg]" : "md:rotate-[0.7deg]"}`}
              >
                <div className="absolute -inset-3 border border-[#68755b]/35 transition-transform duration-700 group-hover:translate-x-2 group-hover:-translate-y-2" aria-hidden="true" />
                <div className="absolute inset-0 overflow-hidden bg-[#e2dbcf] p-12 md:p-20" style={{ clipPath: "polygon(0 0, 96% 0, 100% 4%, 100% 100%, 4% 100%, 0 96%)" }}>
                  <div className="relative h-full w-full overflow-hidden bg-[#f7f5ef]">
                    <Image src={chapter.image} alt={chapter.label} fill unoptimized sizes="(min-width: 768px) 50vw, 100vw" className="object-contain object-center transition-transform duration-1000 group-hover:scale-[1.01]" />
                  </div>
                </div>
                <div className="absolute -top-7 right-0 flex items-center gap-2 text-[8px] tracking-[.3em] uppercase text-[#20261d]/45" aria-hidden="true">
                  <span className="h-px w-8 bg-[#68755b]/60" />
                  JB / 2026
                </div>
                <div className="absolute -bottom-7 left-1 text-[8px] tracking-[.25em] uppercase text-[#20261d]/45" aria-hidden="true">
                  Frankfurt / 50°06′N
                </div>
                <span className="absolute left-8 top-8 bg-[#eee9df]/90 px-3 py-2 text-[9px] tracking-[.3em] uppercase text-[#20261d]/70">{chapter.number} / 04</span>
                <span className="absolute bottom-8 left-8 text-[9px] tracking-[.25em] uppercase text-[#68755b]">{chapter.label}</span>
              </div>
              <div className={`${reverse ? "md:order-1" : ""} max-w-md`}>
                <p className="mb-7 text-[10px] tracking-[.45em] uppercase text-[#68755b]">{chapter.eyebrow}</p>
                <h2 className="mb-8 font-heading text-[clamp(2.8rem,6vw,6rem)] leading-[.9] tracking-[-.05em] text-[#20261d]">{chapter.title}</h2>
                <p className="mb-10 font-body text-base leading-relaxed text-[#20261d]/62 md:text-lg">{chapter.text}</p>
                {product ? (
                  <Link href={`/shop/${product.slug}`} className="inline-flex items-center gap-4 border-b border-[#20261d]/35 pb-3 text-[10px] tracking-[.25em] uppercase text-[#20261d] transition-colors hover:border-[#68755b] hover:text-[#68755b]">
                    Piece ansehen <span>↗</span>
                  </Link>
                ) : (
                  <Link href="/shop" className="inline-flex items-center gap-4 border-b border-[#20261d]/35 pb-3 text-[10px] tracking-[.25em] uppercase text-[#20261d] transition-colors hover:border-[#68755b] hover:text-[#68755b]">
                    Kollektion ansehen <span>↗</span>
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Closing / exclusivity */}
      <section className="border-t border-[#20261d]/15 bg-[#dfe5d8] px-6 py-28 text-center md:py-40">
        <p className="mb-8 text-[10px] tracking-[.5em] uppercase text-[#68755b]">The collection</p>
        <h2 className="mx-auto mb-10 max-w-4xl font-heading text-[clamp(3rem,8vw,8rem)] leading-[.82] tracking-[-.06em] text-[#20261d]">Nicht für alle.<br /><span className="text-[#68755b]">Für dich.</span></h2>
        <p className="mx-auto mb-12 max-w-md font-body leading-relaxed text-[#20261d]/62">Eine Kollektion mit klarer Sprache und eigenem Charakter. Entdecke deinen Look bei Blazed Outfitters.</p>
        <Link href="/shop" className="inline-flex h-12 items-center justify-center bg-[#20261d] px-9 text-[10px] tracking-[.3em] uppercase text-[#eee9df] transition-colors hover:bg-[#68755b]">Zum Shop</Link>
      </section>
    </main>
  );
}
