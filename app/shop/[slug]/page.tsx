import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/woocommerce";
import { getProductRating } from "@/lib/reviews";
import ProductDetail from "@/app/components/ProductDetail";
import RelatedProducts from "@/app/components/RelatedProducts";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);
  if (!product) return {};

  const title      = product.name;
  const shortDesc  = product.short_description?.replace(/<[^>]+>/g, "").trim();
  const price      = product.price || product.regular_price;
  const description = shortDesc
    ? `${shortDesc.slice(0, 110)} | Ab ${price}€ | Kostenloser Versand in DE`
    : `${title} | Ab ${price}€ | Kostenloser Versand in DE`;
  const image      = product.images[0]?.src;
  const url        = `https://blazedoutfitters.com/shop/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type:        "website",
      url,
      title:       `${title} – Blazed Outfitters`,
      description,
      images: image ? [{ url: image, alt: product.images[0].alt || title }] : [],
    },
    twitter: {
      card:        "summary_large_image",
      title:       `${title} – Blazed Outfitters`,
      description,
      images:      image ? [image] : [],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug).catch(() => null);

  if (!product) notFound();

  const rating = await getProductRating(slug);

  const jsonLd = {
    "@context":    "https://schema.org",
    "@type":       "Product",
    name:          product.name,
    description:   product.short_description?.replace(/<[^>]+>/g, "") || product.name,
    image:         product.images.map((i) => i.src),
    sku:           String(product.id),
    brand:         { "@type": "Brand", name: "Blazed Outfitters" },
    // Nur echte, freigegebene Produktbewertungen; ohne Bewertungen entfällt das Feld.
    ...(rating.count > 0 && rating.average !== null
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.average, reviewCount: rating.count, bestRating: 5, worstRating: 1 } }
      : {}),
    offers: {
      "@type":       "Offer",
      url:           `https://blazedoutfitters.com/shop/${product.slug}`,
      priceCurrency: "EUR",
      price:         product.price || product.regular_price,
      availability:  product.stock_status === "instock"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller:        { "@type": "Organization", name: "Blazed Outfitters" },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "DE" },
        shippingRate: { "@type": "MonetaryAmount", value: "0", currency: "EUR" },
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
      <RelatedProducts
        currentSlug={slug}
        currentCategory={product.categories[0]?.name}
        productTagSlugs={product.tags.map((t) => t.slug)}
        productCategorySlugs={product.categories.map((c) => c.slug)}
      />
    </>
  );
}
