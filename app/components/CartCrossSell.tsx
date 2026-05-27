'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { WooProduct } from '@/lib/woocommerce';

export default function CartCrossSell({ cartSlugs }: { cartSlugs: string[] }) {
  const [suggestions, setSuggestions] = useState<WooProduct[]>([]);

  useEffect(() => {
    fetch('/api/products?per_page=8&orderby=popularity&order=desc')
      .then((r) => (r.ok ? r.json() : []))
      .then((products: WooProduct[]) => {
        setSuggestions(
          products
            .filter((p) => !cartSlugs.includes(p.slug) && p.stock_status !== 'outofstock')
            .slice(0, 3)
        );
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (suggestions.length === 0) return null;

  return (
    <div className="mt-7 pt-7 border-t border-paper3">
      <p className="font-body text-[9px] tracking-[0.3em] uppercase text-tan mb-4">
        Noch passend dazu
      </p>
      <div className="space-y-2">
        {suggestions.map((p) => (
          <Link
            key={p.slug}
            href={`/shop/${p.slug}`}
            className="group flex items-center gap-3 -mx-2 px-2 py-2 hover:bg-paper3 transition-colors rounded-sm"
          >
            <div className="relative w-14 h-14 shrink-0 bg-paper3 overflow-hidden rounded-sm">
              {p.images[0]?.src && (
                <Image
                  src={p.images[0].src}
                  alt={p.images[0].alt || p.name}
                  fill
                  unoptimized
                  sizes="56px"
                  className="object-contain p-1"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-body text-xs text-ink leading-tight truncate group-hover:text-sage transition-colors">
                {p.name}
              </p>
              <p className="font-body text-xs text-ink3 mt-0.5">
                {p.price ? `€${p.price}` : '—'}
              </p>
            </div>
            <span className="font-body text-[10px] text-ink3 group-hover:text-ink transition-colors shrink-0">
              →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
