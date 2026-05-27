import Image from 'next/image';
import Link from 'next/link';
import { getProductsFiltered } from '@/lib/woocommerce';

export default async function RelatedProducts({
  currentSlug,
  currentCategory,
}: {
  currentSlug: string;
  currentCategory?: string;
}) {
  const { products } = await getProductsFiltered({
    per_page: 10,
    orderby: 'popularity',
    order: 'desc',
  }).catch(() => ({ products: [], total: 0 }));

  const filtered = products.filter((p) => p.slug !== currentSlug);
  const related = currentCategory
    ? [
        ...filtered.filter((p) =>
          p.categories.some((c) => c.name === currentCategory)
        ),
        ...filtered.filter(
          (p) => !p.categories.some((c) => c.name === currentCategory)
        ),
      ].slice(0, 3)
    : filtered.slice(0, 3);

  if (related.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 border-t border-paper3 mt-4">
      <p
        className="text-[10px] tracking-[0.5em] uppercase text-ink/30 mb-3"
        style={{ fontFamily: 'var(--font-col-body)' }}
      >
        Complete the Fit
      </p>
      <h2
        className="text-[clamp(1.5rem,3vw,2.5rem)] font-extrabold text-ink leading-none mb-10"
        style={{ fontFamily: 'var(--font-col-heading)' }}
      >
        Passt dazu
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {related.map((p) => (
          <Link key={p.slug} href={`/shop/${p.slug}`} className="group block">
            <div className="mb-4 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
              <div
                className="relative bg-paper3 overflow-hidden"
                style={{
                  aspectRatio: '3/4',
                  clipPath: 'polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)',
                }}
              >
                {p.images[0]?.src ? (
                  <Image
                    src={p.images[0].src}
                    alt={p.images[0].alt || p.name}
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 33vw, 100vw"
                    className="object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-ink/10 text-4xl">–</div>
                )}
                {p.stock_status === 'outofstock' && (
                  <div className="absolute inset-0 bg-ink/60 flex items-center justify-center">
                    <span className="font-body text-[10px] tracking-widest uppercase text-paper/60">
                      Ausverkauft
                    </span>
                  </div>
                )}
                <div
                  className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#c8f030] pointer-events-none"
                  style={{ clipPath: 'polygon(100% 0, 0 0, 100% 100%)' }}
                />
              </div>
            </div>
            <p className="font-body text-[9px] tracking-[0.4em] uppercase text-ink/35 mb-1.5">
              {p.categories[0]?.name ?? 'Blazed Outfitters'}
            </p>
            <p
              className="text-base text-ink leading-snug mb-1.5 group-hover:text-sage transition-colors duration-200"
              style={{ fontFamily: 'var(--font-col-heading)' }}
            >
              {p.name}
            </p>
            <p className="font-body text-sm font-semibold text-sage">
              {p.price ? `€${p.price}` : '—'}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
