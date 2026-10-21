import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { COLLECTIONS, getCollection } from "@/lib/collections";
import { getProductsByTag } from "@/lib/woocommerce";

type Props = { params: Promise<{ slug: string }> };

// getProductsByTag() fetches from Founder OS on every request — without this,
// generateStaticParams below would still cause Next.js to statically freeze
// each collection's product list at build time (see app/shop/page.tsx for
// the confirmed production case: new products silently missing for days).
export const dynamic = "force-dynamic";

/* ── Static params ──────────────────────────────────────────────────── */
export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

/* ── Metadata ───────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = getCollection(slug);
  if (!col) return {};
  return {
    title: { absolute: `${col.name} – Blazed Outfitters | ${col.tagline}` },
    description: col.teaser,
    alternates: { canonical: `https://blazedoutfitters.com/kollektionen/${slug}` },
    openGraph: {
      type: "website",
      url: `https://blazedoutfitters.com/kollektionen/${slug}`,
      title: `${col.name} – Blazed Outfitters`,
      description: col.teaser,
      images: [{ url: col.photo, alt: col.name }],
    },
  };
}

const BADGE_STYLES: Record<string, string> = {
  Newest:  "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab:  "bg-ink text-paper border border-paper/20",
  Droplane:"bg-paper text-ink",
};

/* ── Page ───────────────────────────────────────────────────────────── */
export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const col = getCollection(slug);
  if (!col) notFound();

  // Community → external redirect
  if (!col.wcTag && col.externalUrl) {
    redirect(col.externalUrl);
  }

  // Fetch products by tag
  const products = col.wcTag ? await getProductsByTag(col.wcTag).catch(() => []) : [];

  return (
    <main className="flex-1 bg-ink text-paper">

      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-[70vh] flex items-end overflow-hidden">
        <Image
          src={col.photo}
          alt={col.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-16 md:pb-24">
          {col.badge && (
            <span
              className={`inline-block px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold mb-6 ${BADGE_STYLES[col.badge] ?? "bg-paper text-ink"}`}
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              {col.badge}
            </span>
          )}
          <h1
            className="text-[clamp(2rem,5.5vw,5rem)] leading-none font-extrabold text-paper mb-4"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            {col.name}
          </h1>
          <p
            className="text-xl text-paper/60 italic mb-2"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            {col.tagline}
          </p>
        </div>
      </section>

      {/* ── Story ─────────────────────────────────────────────────────── */}
      <section className="bg-ink border-t border-paper/10 py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <p
            className="text-[9px] tracking-[0.45em] uppercase text-paper/30 mb-10"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Die Geschichte
          </p>
          <div className="space-y-6">
            {col.story.map((para, i) => (
              <p
                key={i}
                className="text-base md:text-lg text-paper/70 leading-relaxed"
                style={{ fontFamily: i === 0 ? "var(--font-col-heading)" : "var(--font-col-body)", fontSize: i === 0 ? "clamp(1.25rem,2.5vw,1.75rem)" : undefined }}
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* ── Lookbook gallery ──────────────────────────────────────────── */}
      {col.lookbookPhotos && col.lookbookPhotos.length > 0 && (
        <section className="bg-ink border-t border-paper/10 py-16 px-4 md:px-6">
          <div className="max-w-7xl mx-auto">
            <p
              className="text-[9px] tracking-[0.45em] uppercase text-paper/30 mb-10 text-center"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Editorial
            </p>
            {col.lookbookPhotos.length === 4 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {col.lookbookPhotos.map((src, i) => (
                  <div key={src} className="relative aspect-[3/4] overflow-hidden rounded-xl bg-paper/5">
                    <Image
                      src={src}
                      alt={`${col.name} Lookbook ${i + 1}`}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover object-top hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {col.lookbookPhotos.map((src, i) => (
                  <div
                    key={src}
                    className={`relative overflow-hidden rounded-xl bg-paper/5 ${i === 0 ? "md:row-span-2 aspect-[3/4] md:aspect-auto" : "aspect-[3/4]"}`}
                  >
                    <Image
                      src={src}
                      alt={`${col.name} Lookbook ${i + 1}`}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover object-top hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Subcategory tabs (REDEFINED only) ─────────────────────────── */}
      {col.subCategories && col.subCategories.length > 0 && (
        <section className="border-t border-paper/10 py-8 px-6">
          <div className="max-w-7xl mx-auto flex items-center gap-6 flex-wrap">
            <span
              className="text-[9px] tracking-[0.3em] uppercase text-paper/30"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Filter:
            </span>
            {["Alle", ...col.subCategories].map((cat) => (
              <button
                key={cat}
                className="font-body text-xs tracking-widest uppercase text-paper/50 hover:text-paper border-b border-transparent hover:border-paper/50 pb-0.5 transition-colors"
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── Products ──────────────────────────────────────────────────── */}
      <section className="border-t border-paper/10 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p
                className="text-[9px] tracking-[0.4em] uppercase text-paper/30 mb-2"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {col.name}
              </p>
              <h2
                className="text-[clamp(2rem,4vw,3rem)] font-bold text-paper leading-none"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Die Produkte
              </h2>
            </div>
            {products.length > 0 && (
              <p className="font-body text-xs text-paper/30">{products.length} Pieces</p>
            )}
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-5">
              {products.map((product) => (
                <Link
                  key={product.slug}
                  href={`/shop/${product.slug}`}
                  className="group block"
                >
                  <div className="relative aspect-square overflow-hidden rounded-xl bg-paper/5">
                    {product.images[0] && (
                      <Image
                        src={product.images[0].src}
                        alt={product.images[0].alt || product.name}
                        fill
                        unoptimized
                        sizes="(min-width: 768px) 33vw, 50vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                    {col.badge === "Limited" && (
                      <span className="absolute top-3 left-3 bg-[#B8A040] text-ink text-[8px] tracking-widest uppercase px-2 py-0.5 font-bold" style={{ fontFamily: "var(--font-col-body)" }}>
                        Limited
                      </span>
                    )}
                  </div>
                  <div className="pt-3 px-1">
                    <p className="font-body text-xs text-paper/40 tracking-widest uppercase mb-1">
                      {product.categories[0]?.name ?? "Blazed Outfitters"}
                    </p>
                    <p className="font-body text-sm text-paper leading-snug mb-1">{product.name}</p>
                    <p className="font-body text-sm text-sage">
                      {product.price ? `€${product.price}` : "—"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="border border-paper/10 py-24 text-center">
              <p
                className="text-[9px] tracking-[0.4em] uppercase text-paper/20 mb-4"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Bald verfügbar
              </p>
              <p
                className="text-3xl font-bold text-paper/20"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                Produkte folgen in Kürze
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="border-t border-paper/10 py-20 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p
            className="text-[9px] tracking-[0.45em] uppercase text-paper/30 mb-8"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Blazed Outfitters
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/kollektionen"
              className="inline-flex items-center justify-center h-12 px-10 border border-paper/30 text-paper font-body text-xs tracking-[0.25em] uppercase hover:bg-paper hover:text-ink transition-colors"
            >
              ← Alle Kollektionen
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center h-12 px-10 bg-paper text-ink font-body text-xs tracking-[0.25em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Shop the Collection
            </Link>
          </div>
        </div>
      </section>

    </main>
  );
}
