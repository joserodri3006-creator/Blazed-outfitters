'use client';

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import type { WooProduct } from "@/lib/woocommerce";

const TABS = [
  { label: "Alle", tag: null },
  { label: "REDEFINED", tag: "redefined" },
  { label: "Timeless", tag: "timeless" },
  { label: "Blazed Ritual", tag: "blazed-ritual" },
  { label: "Community", tag: "community" },
] as const;

export default function ProductGrid({ initialProducts }: { initialProducts: WooProduct[] }) {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [products, setProducts] = useState<WooProduct[]>(initialProducts);
  const [visible, setVisible] = useState(true);
  const [isPending, startTransition] = useTransition();

  async function handleTab(tag: string | null) {
    if (tag === activeTab) return;

    // Fade out
    setVisible(false);

    await new Promise((r) => setTimeout(r, 200));

    startTransition(async () => {
      const url = tag ? `/api/products?tag=${encodeURIComponent(tag)}` : `/api/products`;
      const res = await fetch(url);
      const data: WooProduct[] = res.ok ? await res.json() : initialProducts;
      setProducts(data);
      setActiveTab(tag);
      setVisible(true);
    });
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-10">
        {TABS.map((tab) => {
          const isActive = tab.tag === activeTab;
          return (
            <button
              key={tab.label}
              onClick={() => handleTab(tab.tag)}
              disabled={isPending}
              className={[
                "font-body text-[10px] tracking-[0.2em] uppercase px-4 h-8 transition-colors",
                isActive
                  ? "bg-ink text-paper"
                  : "border border-ink3 text-ink3 hover:border-ink hover:text-ink",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Product grid */}
      <ul
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 transition-opacity duration-200"
        style={{ opacity: visible ? 1 : 0 }}
      >
        {products.map((p) => {
          const image = p.images[0];
          const category = p.categories[0];
          const soldOut = p.stock_status === "outofstock";

          return (
            <li key={p.id} className="border border-paper3">
              <Link href={`/shop/${p.id}`} className="group block">
                <div className="relative aspect-square bg-paper3 overflow-hidden">
                  {image ? (
                    <Image
                      src={image.src}
                      alt={image.alt || p.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      className="object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-paper3" />
                  )}
                  {soldOut && (
                    <span className="absolute top-2 left-2 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-ink text-paper">
                      Sold Out
                    </span>
                  )}
                </div>

                <div className="p-3">
                  {category && (
                    <p className="font-body text-[9px] tracking-widest uppercase text-tan mb-1">
                      {category.name}
                    </p>
                  )}
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-body text-xs text-ink group-hover:text-sage transition-colors truncate">
                      {p.name}
                    </p>
                    <p className="font-heading text-sm text-ink shrink-0">
                      {p.price ? `€${p.price}` : ""}
                    </p>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}

        {products.length === 0 && (
          <li className="col-span-full py-16 text-center font-body text-sm text-ink3">
            Keine Produkte in dieser Kollektion.
          </li>
        )}
      </ul>
    </div>
  );
}
