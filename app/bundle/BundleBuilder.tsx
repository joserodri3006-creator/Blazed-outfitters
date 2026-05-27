'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import type { WooProduct } from '@/lib/woocommerce';
import { useCart } from '@/context/CartContext';

function getDiscount(count: number): number {
  if (count >= 3) return 0.15;
  if (count === 2) return 0.10;
  return 0;
}

function discountedPrice(price: string, discount: number): string {
  return (parseFloat(price) * (1 - discount)).toFixed(2);
}

export default function BundleBuilder() {
  const router = useRouter();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<WooProduct[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch('/api/products?per_page=20&orderby=popularity&order=desc')
      .then((r) => (r.ok ? r.json() : []))
      .then((data: WooProduct[]) =>
        setProducts(data.filter((p) => p.stock_status !== 'outofstock' && p.price))
      )
      .catch(() => {});
  }, []);

  function toggle(slug: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) {
        next.delete(slug);
      } else if (next.size < 3) {
        next.add(slug);
      }
      return next;
    });
  }

  const selectedProducts = products.filter((p) => selected.has(p.slug));
  const discount = getDiscount(selected.size);
  const total = selectedProducts.reduce(
    (sum, p) => sum + parseFloat(discountedPrice(p.price!, discount)),
    0
  );

  function handleAddToCart() {
    if (selected.size < 2) return;
    setAdding(true);
    selectedProducts.forEach((p) => {
      addToCart({
        id: p.id,
        name: p.name,
        price: discountedPrice(p.price!, discount),
        image: p.images[0]?.src ?? '',
        size: '',
        color: '',
        quantity: 1,
        slug: p.slug,
        variation_id: undefined,
        source: undefined,
      });
    });
    router.push('/cart');
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-ink text-paper px-6 py-14">
        <div className="max-w-7xl mx-auto">
          <p className="font-body text-[10px] tracking-[0.4em] uppercase text-[#c8f030] mb-4">
            Bundle Builder
          </p>
          <h1
            className="text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-none mb-4"
            style={{ fontFamily: 'var(--font-col-heading)' }}
          >
            Stell dein Bundle<br />zusammen
          </h1>
          <p className="font-body text-sm text-paper/50 max-w-md leading-relaxed">
            Wähle 2–3 Pieces und spare automatisch. Je mehr du kombinierst, desto mehr sparst du.
          </p>
        </div>
      </section>

      {/* Discount strip */}
      <div className="bg-paper2 border-y border-paper3 px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-6 sm:gap-12">
          {[
            { label: '2 Pieces', badge: '10 % Rabatt' },
            { label: '3 Pieces', badge: '15 % Rabatt' },
          ].map(({ label, badge }) => (
            <div key={label} className="flex items-center gap-2 font-body text-[10px] tracking-widest uppercase">
              <span className="text-ink3">{label}</span>
              <span className="text-ink3">→</span>
              <span className="bg-[#c8f030] text-ink px-2 py-0.5">{badge}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Product grid */}
      <section className="max-w-7xl mx-auto px-6 py-10 pb-36">
        {products.length === 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-paper3 mb-3" />
                <div className="h-3 bg-paper3 rounded w-2/3 mb-2" />
                <div className="h-3 bg-paper3 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : (
          <ul className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((p) => {
              const isSelected = selected.has(p.slug);
              const isDisabled = !isSelected && selected.size >= 3;
              return (
                <li key={p.slug}>
                  <button
                    onClick={() => toggle(p.slug)}
                    disabled={isDisabled}
                    className={[
                      'group relative w-full text-left transition-all duration-200',
                      isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer',
                    ].join(' ')}
                  >
                    {/* Image */}
                    <div
                      className={[
                        'relative overflow-hidden mb-3 bg-paper3 transition-[box-shadow] duration-200',
                        isSelected ? 'ring-2 ring-[#c8f030]' : '',
                      ].join(' ')}
                      style={{
                        aspectRatio: '3/4',
                        clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)',
                      }}
                    >
                      {p.images[0]?.src && (
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt || p.name}
                          fill
                          unoptimized
                          sizes="(min-width: 1024px) 33vw, 50vw"
                          className="object-contain transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      )}

                      {/* Selected badge */}
                      {isSelected && (
                        <div className="absolute top-2 right-2 w-7 h-7 bg-[#c8f030] flex items-center justify-center text-ink text-sm font-bold">
                          ✓
                        </div>
                      )}
                    </div>

                    {/* Text */}
                    <p className="font-body text-[9px] tracking-widest uppercase text-ink/35 mb-1">
                      {p.categories[0]?.name ?? 'Blazed Outfitters'}
                    </p>
                    <p
                      className="text-sm text-ink leading-snug mb-1 group-hover:text-sage transition-colors"
                      style={{ fontFamily: 'var(--font-col-heading)' }}
                    >
                      {p.name}
                    </p>
                    <div className="flex items-baseline gap-2">
                      {discount > 0 && isSelected ? (
                        <>
                          <span className="font-body text-sm font-semibold text-sage">
                            €{discountedPrice(p.price!, discount)}
                          </span>
                          <span className="font-body text-xs text-ink3 line-through">
                            €{p.price}
                          </span>
                        </>
                      ) : (
                        <span className="font-body text-sm text-ink">
                          {p.price ? `€${p.price}` : '—'}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Sticky action bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-ink border-t border-paper/15">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center gap-4">
          {selected.size < 2 ? (
            <p className="font-body text-sm text-paper/45 flex-1">
              Wähle mindestens 2 Pieces, um ein Bundle zu erstellen
            </p>
          ) : (
            <div className="flex-1 flex flex-wrap gap-x-6 gap-y-1">
              <span className="font-body text-sm text-paper">
                <strong className="text-[#c8f030]">{selected.size} Pieces</strong> ausgewählt
              </span>
              <span className="font-body text-sm text-[#c8f030]">
                {Math.round(discount * 100)} % Rabatt
              </span>
              <span className="font-body text-sm text-paper">
                Gesamt: <strong>€{total.toFixed(2)}</strong>
              </span>
            </div>
          )}
          <button
            onClick={handleAddToCart}
            disabled={selected.size < 2 || adding}
            className={[
              'shrink-0 h-12 px-10 font-body text-xs tracking-[0.3em] uppercase transition-all',
              selected.size >= 2 && !adding
                ? 'bg-[#c8f030] text-ink hover:brightness-105'
                : 'bg-paper/10 text-paper/30 cursor-not-allowed',
            ].join(' ')}
          >
            {adding ? 'Wird hinzugefügt…' : 'Bundle in den Warenkorb'}
          </button>
        </div>
      </div>
    </>
  );
}
