import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/woocommerce";
import ProductActions from "@/app/components/ProductActions";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const isOnSale =
    product.sale_price &&
    product.regular_price &&
    product.sale_price !== product.regular_price;

  const sizeAttribute = product.attributes.find(
    (a) =>
      a.name.toLowerCase().includes("size") ||
      a.name.toLowerCase().includes("größe") ||
      a.name.toLowerCase().includes("grosse")
  );

  return (
    <main className="flex-1 bg-paper">
      {/* Back link */}
      <div className="max-w-7xl mx-auto px-6 pt-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 font-body text-xs tracking-widest uppercase text-ink3 hover:text-ink transition-colors"
        >
          <span aria-hidden="true">←</span> Zurück zum Shop
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-5 gap-10 lg:gap-20 items-start">

          {/* ── Left: images (60% = 3 cols) ─────────────────────────────── */}
          <div className="lg:col-span-3">
            {/* Main image */}
            <div className="relative aspect-[3/4] bg-paper3 overflow-hidden">
              {product.images[0] ? (
                <Image
                  src={product.images[0].src}
                  alt={product.images[0].alt || product.name}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full bg-paper3" />
              )}
              {isOnSale && (
                <span className="absolute top-4 left-4 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 bg-sage text-paper">
                  Sale
                </span>
              )}
            </div>

            {/* Secondary images */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {product.images.slice(1, 5).map((img) => (
                  <div
                    key={img.src}
                    className="relative aspect-square bg-paper3 overflow-hidden"
                  >
                    <Image
                      src={img.src}
                      alt={img.alt || product.name}
                      fill
                      sizes="15vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: product info (40% = 2 cols) ──────────────────────── */}
          <div className="lg:col-span-2 lg:sticky lg:top-24">
            {/* Category */}
            {product.categories[0] && (
              <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-4">
                {product.categories[0].name}
              </p>
            )}

            {/* Name */}
            <h1 className="font-heading text-[clamp(2rem,4vw,3.5rem)] leading-tight text-ink mb-6">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-5">
              {isOnSale ? (
                <>
                  <span className="font-heading text-3xl text-ink">
                    €{product.sale_price}
                  </span>
                  <span className="font-body text-base text-ink3 line-through">
                    €{product.regular_price}
                  </span>
                </>
              ) : (
                <span className="font-heading text-3xl text-ink">
                  {product.price ? `€${product.price}` : ""}
                </span>
              )}
            </div>

            {/* Stock badge */}
            <div className="mb-6">
              {product.stock_status === "instock" ? (
                <span className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase text-sage">
                  <span className="w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
                  Auf Lager
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase text-ink3">
                  <span className="w-1.5 h-1.5 rounded-full bg-ink3" aria-hidden="true" />
                  Ausverkauft
                </span>
              )}
            </div>

            {/* Short description */}
            {product.short_description && (
              <div
                className="font-body text-sm text-ink3 leading-relaxed mb-8 [&>p]:mb-2"
                dangerouslySetInnerHTML={{ __html: product.short_description }}
              />
            )}

            {/* Size selector + CTA */}
            <ProductActions
              permalink={product.permalink}
              sizes={sizeAttribute?.options ?? []}
              inStock={product.stock_status === "instock"}
            />

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="mt-8 pt-8 border-t border-paper3">
                <p className="font-body text-[10px] tracking-[0.25em] uppercase text-tan mb-3">
                  Kollektion
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="font-body text-[10px] tracking-widest uppercase px-3 py-1 border border-paper3 text-ink3"
                    >
                      {tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
