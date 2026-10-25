'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Collection } from "@/lib/collections";

const BADGE_STYLES: Record<string, string> = {
  Newest: "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab: "bg-ink text-paper",
  Droplane: "bg-paper text-ink",
};

export default function CollectionCarousel({ collections }: { collections: Collection[] }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const goTo = (index: number) => {
    const next = (index + collections.length) % collections.length;
    setActive(next);
    trackRef.current?.children[next]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const firstSlide = track.children[0] as HTMLElement | undefined;
      const slideWidth = firstSlide ? firstSlide.offsetWidth + 16 : 0;
      if (slideWidth) setActive(Math.round(track.scrollLeft / slideWidth));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section aria-label="Kollektionen" className="bg-ink px-3 pb-3">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between px-1 py-8">
          <div>
            <p className="text-[10px] tracking-[0.5em] uppercase text-paper/30" style={{ fontFamily: "var(--font-col-body)" }}>
              Shop by Kollektion
            </p>
            <p className="mt-2 text-xs text-paper/45 sm:hidden">Wischen zum Entdecken</p>
          </div>
          <Link href="/kollektionen" className="font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors">
            Alle →
          </Link>
        </div>

        <div
          ref={trackRef}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") goTo(active + 1);
            if (event.key === "ArrowLeft") goTo(active - 1);
          }}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-sage [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-live="polite"
        >
          {collections.map((collection, index) => {
            const href = collection.externalUrl ?? `/kollektionen/${collection.slug}`;
            return (
              <article key={collection.slug} className="min-w-[calc(50%-0.5rem)] snap-start">
                <div className="overflow-hidden rounded-2xl bg-paper shadow-[0_10px_28px_rgba(0,0,0,0.22)]">
                  <Link href={href} {...(collection.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="group block">
                    <div className="relative aspect-[4/3] w-full bg-paper">
                      <Image
                        src={collection.photo}
                        alt={collection.name}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 768px) 100vw, 100vw"
                        className="object-contain transition-transform duration-700 group-hover:scale-[1.02]"
                      />
                    </div>
                    <div className="p-4 md:p-7">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <p className="text-[8px] tracking-[0.25em] uppercase text-ink/40" style={{ fontFamily: "var(--font-col-body)" }}>
                          {String(index + 1).padStart(2, "0")} — Kollektion
                        </p>
                        {collection.badge && <span className={`px-2 py-1 text-[8px] tracking-[0.18em] uppercase font-bold ${BADGE_STYLES[collection.badge] ?? "bg-ink text-paper"}`}>{collection.badge}</span>}
                      </div>
                      <h2 className="text-[clamp(1.35rem,3.5vw,3rem)] font-extrabold leading-[0.92] text-ink" style={{ fontFamily: "var(--font-col-heading)" }}>
                        {collection.name}
                      </h2>
                      <p className="mt-2 line-clamp-1 text-xs italic text-ink/55" style={{ fontFamily: "var(--font-col-body)" }}>{collection.tagline}</p>
                      <span className="mt-4 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-[8px] tracking-[0.22em] uppercase text-ink/70 group-hover:border-ink group-hover:text-ink" style={{ fontFamily: "var(--font-col-body)" }}>
                        {collection.externalUrl ? "Auf Droplane →" : "Entdecken →"}
                      </span>
                    </div>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 px-1">
          <button type="button" onClick={() => goTo(active - 1)} aria-label="Vorherige Kollektion" className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/25 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink">←</button>
          <div className="flex items-center gap-2" aria-label={`${active + 1} von ${collections.length}`}>
            {collections.map((collection, index) => (
              <button key={collection.slug} type="button" onClick={() => goTo(index)} aria-label={`${collection.name} anzeigen`} aria-current={active === index ? "true" : undefined} className={`h-2 rounded-full transition-all ${active === index ? "w-8 bg-sage" : "w-2 bg-paper/30 hover:bg-paper/60"}`} />
            ))}
          </div>
          <button type="button" onClick={() => goTo(active + 1)} aria-label="Nächste Kollektion" className="flex h-11 w-11 items-center justify-center rounded-full border border-paper/25 text-paper transition-colors hover:border-paper hover:bg-paper hover:text-ink">→</button>
        </div>
      </div>
    </section>
  );
}
