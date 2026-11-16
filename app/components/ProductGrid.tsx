'use client';

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import type { WooProduct } from "@/lib/woocommerce";
import { colorToHex, isLightColor, getProductColors } from "@/lib/colors";

const TABS = [
  { label: "Alle",      tags: [] as string[] },
  { label: "Timeless",  tags: ["timeless"] },
  { label: "REDEFINED", tags: ["redefined", "redifined"] },
  { label: "Oversized", tags: ["oversized"] },
  { label: "T-Shirts",  tags: ["t-shirt"] },
];

async function fetchByTag(slug: string): Promise<WooProduct[]> {
  const res = await fetch(`/api/products?tag=${encodeURIComponent(slug)}`);
  if (!res.ok) return [];
  return res.json();
}

export default function ProductGrid({ initialProducts }: { initialProducts: WooProduct[] }) {
  const [activeLabel, setActiveLabel] = useState("Alle");
  const [products, setProducts] = useState<WooProduct[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const tab = TABS.find((t) => t.label === activeLabel)!;

    if (tab.tags.length === 0) {
      setProducts(initialProducts);
      return;
    }

    let cancelled = false;
    setLoading(true);

    // Fetch each tag slug separately in parallel, then merge + deduplicate by id
    Promise.all(tab.tags.map(fetchByTag))
      .then((results) => {
        const seen = new Set<number>();
        const merged = results.flat().filter((p) => {
          if (seen.has(p.id)) return false;
          seen.add(p.id);
          return true;
        });
        if (!cancelled) {
          setProducts(merged);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [activeLabel]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-10">
        {TABS.map((tab) => {
          const isActive = tab.label === activeLabel;
          return (
            <button
              key={tab.label}
              onClick={() => setActiveLabel(tab.label)}
              disabled={loading}
              className={[
                "font-body text-[10px] tracking-[0.2em] uppercase px-4 h-8 transition-colors",
                isActive
                  ? "bg-ink text-paper"
                  : "border border-ink3 text-ink3 hover:border-ink hover:text-ink disabled:opacity-50",
              ].join(" ")}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <li key={i} className="border border-paper3 animate-pulse">
              <div className="aspect-square bg-paper3" />
              <div className="p-3 space-y-2">
                <div className="h-2 bg-paper3 rounded w-1/3" />
                <div className="h-3 bg-paper3 rounded w-2/3" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Product grid */}
      {!loading && (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => {
            const image = p.images[0];
            const category = p.categories[0];
            const soldOut = p.stock_status === "outofstock";

            const colors = getProductColors(p);

            return (
              <li key={p.id} className="border border-paper3">
                <Link href={`/shop/${p.slug}`} className="group block">
                  <div className="relative aspect-square bg-paper3 overflow-hidden">
                    {image ? (
                      <Image
                        src={image.src}
                        alt={image.alt || p.name}
                        fill
                        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                        className="object-contain p-2 group-hover:scale-105 transition-transform duration-500"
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
                    {colors.length > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        {colors.slice(0, 4).map((color) => (
                          <span
                            key={color}
                            title={color}
                            className="w-3 h-3 rounded-full"
                            style={{
                              backgroundColor: colorToHex(color),
                              boxShadow: isLightColor(color) ? "0 0 0 1px #D5CCC0" : undefined,
                            }}
                          />
                        ))}
                        {colors.length > 4 && (
                          <span className="font-body text-[9px] text-ink3 leading-none">+{colors.length - 4}</span>
                        )}
                      </div>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}

          {products.length === 0 && (
            <li className="col-span-full py-16 text-center font-body text-sm text-ink3">
              Keine Produkte gefunden.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
