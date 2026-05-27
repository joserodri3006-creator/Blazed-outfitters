'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { WooProduct } from '@/lib/woocommerce';

const STEP_SELECTOR = 'a[data-slide]'; // selector for card elements

export default function HotSlider({ products }: { products: WooProduct[] }) {
  const trackRef  = useRef<HTMLDivElement>(null);
  const [atStart,   setAtStart]   = useState(true);
  const [atEnd,     setAtEnd]     = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused,    setPaused]    = useState(false);

  /* ── helpers ──────────────────────────────────────────────────────── */

  const getStep = useCallback((): number => {
    const el = trackRef.current;
    if (!el) return 0;
    const card = el.querySelector(STEP_SELECTOR) as HTMLElement | null;
    if (!card) return el.clientWidth;
    return card.offsetWidth + parseFloat(getComputedStyle(el).gap || '16');
  }, []);

  const checkEdges = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft < 8);
    setAtEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 8);
    const step = getStep();
    if (step > 0) setActiveIdx(Math.round(el.scrollLeft / step));
  }, [getStep]);

  const scrollTo = useCallback((idx: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * getStep(), behavior: 'smooth' });
  }, [getStep]);

  const next = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const isEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 8;
    if (isEnd) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: getStep(), behavior: 'smooth' });
    }
  }, [getStep]);

  const prev = useCallback(() => {
    trackRef.current?.scrollBy({ left: -getStep(), behavior: 'smooth' });
  }, [getStep]);

  /* ── auto-advance ──────────────────────────────────────────────────── */
  useEffect(() => {
    if (paused) return;
    const t = setInterval(next, 4000);
    return () => clearInterval(t);
  }, [paused, next]);

  /* ── initial edge check ────────────────────────────────────────────── */
  useEffect(() => { checkEdges(); }, [checkEdges]);

  /* ── render ────────────────────────────────────────────────────────── */
  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ── Track ── */}
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto"
        style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        onScroll={checkEdges}
      >
        {products.map((p) => (
          <Link
            key={p.slug}
            href={`/shop/${p.slug}`}
            data-slide=""
            /* 80vw mobile · 2-up tablet · 3-up desktop */
            className="group flex-shrink-0 w-[80vw] sm:w-[calc(50%-8px)] lg:w-[calc(33.33%-11px)]"
            style={{ scrollSnapAlign: 'start' }}
          >
            {/* Image frame — cut-corner, full product visible */}
            <div
              className="relative overflow-hidden mb-4 bg-[#f0ede8]"
              style={{
                aspectRatio: '3/4',
                clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)',
              }}
            >
              {p.images[0] ? (
                <Image
                  src={p.images[0].src}
                  alt={p.images[0].alt || p.name}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 80vw"
                  className="object-contain group-hover:scale-[1.04] transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-paper/20 text-4xl">–</div>
              )}

              {/* Out-of-stock overlay */}
              {p.stock_status === 'outofstock' && (
                <div className="absolute inset-0 bg-ink/65 flex items-center justify-center">
                  <span className="font-body text-[10px] tracking-widest uppercase text-paper/55">
                    Ausverkauft
                  </span>
                </div>
              )}

              {/* Top-right corner accent */}
              <div
                className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#c8f030] pointer-events-none"
                style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }}
              />
            </div>

            {/* Text */}
            <p className="font-body text-[9px] tracking-[0.4em] uppercase text-paper/35 mb-1.5">
              {p.categories[0]?.name ?? 'Blazed Outfitters'}
            </p>
            <p
              className="text-base text-paper leading-snug mb-1.5 group-hover:text-[#c8f030] transition-colors duration-200"
              style={{ fontFamily: 'var(--font-col-heading)' }}
            >
              {p.name}
            </p>
            <p className="font-body text-sm font-semibold text-[#c8f030]">
              {p.price ? `€${p.price}` : '—'}
            </p>
          </Link>
        ))}
      </div>

      {/* ── Arrows ── */}
      <button
        onClick={prev}
        aria-label="Zurück"
        className={`absolute left-0 top-[38%] -translate-y-1/2 -translate-x-3 w-10 h-10 border border-paper/15 bg-ink/80 backdrop-blur-sm text-paper/70 flex items-center justify-center hover:text-paper hover:border-paper/35 transition-all duration-200 text-lg z-10 ${atStart ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        ‹
      </button>
      <button
        onClick={next}
        aria-label="Weiter"
        className={`absolute right-0 top-[38%] -translate-y-1/2 translate-x-3 w-10 h-10 border border-paper/15 bg-ink/80 backdrop-blur-sm text-paper/70 flex items-center justify-center hover:text-paper hover:border-paper/35 transition-all duration-200 text-lg z-10 ${atEnd ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
      >
        ›
      </button>

      {/* ── Progress lines ── */}
      <div className="flex items-center justify-center gap-2 mt-8">
        {products.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            aria-label={`Produkt ${i + 1}`}
            className={`h-[2px] transition-all duration-400 ${
              i === activeIdx
                ? 'w-8 bg-[#c8f030]'
                : 'w-4 bg-paper/20 hover:bg-paper/40'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
