'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WooProduct } from "@/lib/woocommerce";
import ThreeForTwoBanner from "@/app/components/ThreeForTwoBanner";

/* ── countdown to campaign end ───────────────────────────────────────── */

function useCountdownTo(targetIso: string) {
  const [time, setTime] = useState({ d: 0, h: "00", m: "00", s: "00", done: false });

  useEffect(() => {
    const target = new Date(targetIso).getTime();
    function tick() {
      const diff = Math.max(0, Math.floor((target - Date.now()) / 1000));
      setTime({
        d: Math.floor(diff / 86400),
        h: String(Math.floor((diff % 86400) / 3600)).padStart(2, "0"),
        m: String(Math.floor((diff % 3600) / 60)).padStart(2, "0"),
        s: String(diff % 60).padStart(2, "0"),
        done: diff <= 0,
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return time;
}

/* ── product card ─────────────────────────────────────────────────────── */

function SaleCard({ product }: { product: WooProduct }) {
  const discount = Math.round(
    ((Number(product.regular_price) - Number(product.price)) / Number(product.regular_price)) * 100
  );
  const lowStock =
    typeof product.stock_quantity === "number" && product.stock_quantity > 0 && product.stock_quantity <= 4;
  const soldOut = product.stock_quantity === 0;

  return (
    <li>
      <Link href={`/shop/${product.slug}`} className="group block">
        <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
          <div
            className="relative aspect-square bg-paper3 overflow-hidden"
            style={{ clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)" }}
          >
            {product.images[0]?.src ? (
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt || product.name}
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full bg-paper3" />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />
            {discount > 0 && (
              <span className="absolute top-2 left-2 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-[#c8f030] text-[#0a0a0f] font-semibold">
                -{discount}%
              </span>
            )}
            {soldOut && (
              <span className="absolute top-2 right-2 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-ink3 text-paper">
                Ausverkauft
              </span>
            )}
          </div>
        </div>

        <div>
          <p className="font-heading text-lg leading-tight text-ink group-hover:text-sage transition-colors mb-1">
            {product.name}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-body text-sm text-sage font-semibold">€{product.price}</span>
            <span className="font-body text-xs text-ink3 line-through">€{product.regular_price}</span>
          </div>
          {lowStock && (
            <p className="font-body text-[10px] text-sage mt-1">
              Nur noch {product.stock_quantity} verfügbar
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}

/* ── main page ────────────────────────────────────────────────────────── */

export default function SalePage({
  products,
  maxDiscount,
  saleEndIso,
}: {
  products: WooProduct[];
  maxDiscount: number;
  saleEndIso: string;
}) {
  const countdown = useCountdownTo(saleEndIso);

  // Lowest remaining stock first — urgency on scarce sizes/pieces.
  const sorted = [...products].sort((a, b) => {
    const aStock = a.stock_quantity ?? Infinity;
    const bStock = b.stock_quantity ?? Infinity;
    return aStock - bStock;
  });

  return (
    <main className="flex-1 bg-paper">
      {/* 3-fuer-2 Sticky Banner */}
      <div className="sticky top-0 z-40">
        <ThreeForTwoBanner />
      </div>
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <section className="bg-[#0a0a0f] text-paper px-6 py-16 sm:py-20 border-b border-[#c8f030]/20">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-[#c8f030] mb-6">
            Platz für Neues
          </p>
          <h1 className="font-heading text-[clamp(2.75rem,8vw,5.5rem)] leading-[0.95] text-paper mb-6 max-w-3xl">
            {maxDiscount > 0 ? `Bis zu ${maxDiscount}% reduziert.` : "Jetzt reduziert."}
          </h1>
          <p className="font-body text-sm sm:text-base text-paper/60 max-w-lg mb-10 leading-relaxed">
            Wir räumen auf – und du profitierst davon. Ausgewählte Styles aus unserem Lager,
            jetzt stark reduziert. Kein Fake-Sale, keine künstlich aufgeblähten Preise – einfach
            Platz für das, was als Nächstes kommt.
          </p>

          {/* Countdown */}
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
            {!countdown.done ? (
              [
                { label: "Tage", value: String(countdown.d).padStart(2, "0") },
                { label: "Std",  value: countdown.h },
                { label: "Min",  value: countdown.m },
                { label: "Sek",  value: countdown.s },
              ].map((unit) => (
                <div key={unit.label} className="text-center">
                  <div className="font-heading text-3xl sm:text-4xl text-[#c8f030] leading-none mb-1">
                    {unit.value}
                  </div>
                  <div className="font-body text-[9px] tracking-widest uppercase text-paper/40">
                    {unit.label}
                  </div>
                </div>
              ))
            ) : (
              <p className="font-body text-sm text-[#c8f030] uppercase tracking-widest">
                Die Aktion ist beendet
              </p>
            )}
          </div>

          <p className="font-body text-[11px] tracking-wide text-paper/35 mt-8">
            ⏳ Aktion bis 13.09 · Nur solange der Vorrat reicht · Keine Nachproduktion
          </p>
        </div>
      </section>

      {/* ── PRODUCT GRID ─────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        {sorted.length > 0 ? (
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {sorted.map((p) => (
              <SaleCard key={p.id} product={p} />
            ))}
          </ul>
        ) : (
          <div className="py-24 text-center">
            <p className="font-heading text-[clamp(1.75rem,4vw,2.75rem)] text-ink3 mb-4">
              Die nächsten Sale-Styles kommen bald
            </p>
            <p className="font-body text-sm text-ink3 mb-8 max-w-sm mx-auto leading-relaxed">
              Wir befüllen den Sale gerade laufend. Schau in Kürze wieder vorbei oder entdecke
              den restlichen Shop.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
            >
              Zum Shop
            </Link>
          </div>
        )}
      </section>

      {/* ── TRUST / URGENCY FOOTER STRIP ─────────────────────────────── */}
      <section className="bg-ink py-10 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="font-body text-sm text-paper/50 max-w-lg mx-auto leading-relaxed">
            Diese Styles kommen nicht zurück. Was weg ist, ist weg — sichere dir jetzt deine
            Favoriten, bevor sie jemand anderes tut.
          </p>
        </div>
      </section>
    </main>
  );
}
