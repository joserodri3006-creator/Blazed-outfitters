import Image from 'next/image';
import { getProductsByTag, getProductsFiltered } from '@/lib/woocommerce';
import type { WooProduct } from '@/lib/woocommerce';
import RelatedProductLink from './RelatedProductLink';

function getRelatedTagSlugs(tagSlugs: string[], catSlugs: string[]): string[] {
  const all = [...tagSlugs, ...catSlugs].join(' ').toLowerCase();
  if (/t-shirt|shirt/.test(all)) return ['hoodie', 'cap'];
  if (/hoodie|pullover/.test(all)) return ['t-shirt', 'cap'];
  if (/jasis|collab/.test(all)) return ['jasis-drama', 'collab'];
  if (/event|limited/.test(all)) return ['limited', 'event'];
  return [];
}

export default async function RelatedProducts({
  currentSlug,
  currentCategory,
  productTagSlugs = [],
  productCategorySlugs = [],
}: {
  currentSlug: string;
  currentCategory?: string;
  productTagSlugs?: string[];
  productCategorySlugs?: string[];
}) {
  const targetTags = getRelatedTagSlugs(productTagSlugs, productCategorySlugs);

  let related: WooProduct[] = [];

  if (targetTags.length > 0) {
    const tagResults = await Promise.all(
      targetTags.map((tag) => getProductsByTag(tag).catch(() => [] as WooProduct[]))
    );
    const seen = new Set<string>();
    for (const p of tagResults.flat()) {
      if (seen.has(p.slug) || p.slug === currentSlug) continue;
      seen.add(p.slug);
      related.push(p);
    }
  }

  if (related.length < 3) {
    const { products } = await getProductsFiltered({
      per_page: 10,
      orderby: 'popularity',
      order: 'desc',
    }).catch(() => ({ products: [], total: 0 }));

    const seen = new Set(related.map((p) => p.slug));
    seen.add(currentSlug);

    const fallback = currentCategory
      ? [
          ...products.filter((p) => !seen.has(p.slug) && p.categories.some((c) => c.name === currentCategory)),
          ...products.filter((p) => !seen.has(p.slug) && !p.categories.some((c) => c.name === currentCategory)),
        ]
      : products.filter((p) => !seen.has(p.slug));

    related = [...related, ...fallback].slice(0, 3);
  } else {
    related = related.slice(0, 3);
  }

  if (related.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 border-t border-paper3 mt-4">
      <p
        className="text-[10px] tracking-[0.5em] uppercase text-ink/30 mb-3"
        style={{ fontFamily: 'var(--font-col-body)' }}
      >
        Passt dazu
      </p>
      <h2
        className="text-[clamp(1.5rem,3vw,2.5rem)] font-extrabold text-ink leading-none mb-10"
        style={{ fontFamily: 'var(--font-col-heading)' }}
      >
        Das könnte dir gefallen
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {related.map((p) => (
          <RelatedProductLink
            key={p.slug}
            href={`/shop/${p.slug}`}
            fromSlug={currentSlug}
            toSlug={p.slug}
            className="group block"
          >
            <div className="mb-4 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
              <div
                className="relative aspect-square bg-paper3 overflow-hidden"
                style={{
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
                    className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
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
          </RelatedProductLink>
        ))}
      </div>
    </section>
  );
}
