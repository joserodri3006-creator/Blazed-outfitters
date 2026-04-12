import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug } from "@/lib/woocommerce";
import ProductDetail from "@/app/components/ProductDetail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const title       = product.name;
  const description = product.short_description
    ? product.short_description.replace(/<[^>]+>/g, "").slice(0, 155)
    : `${product.name} – Premium Streetwear bei Blazed Outfitters. Jetzt kaufen.`;
  const image       = product.images[0]?.src;
  const price       = product.price;
  const url         = `https://blazedoutfitters.com/shop/${slug}`;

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
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const jsonLd = {
    "@context":    "https://schema.org",
    "@type":       "Product",
    name:          product.name,
    description:   product.short_description?.replace(/<[^>]+>/g, "") || product.name,
    image:         product.images.map((i) => i.src),
    sku:           String(product.id),
    brand:         { "@type": "Brand", name: "Blazed Outfitters" },
    offers: {
      "@type":       "Offer",
      url:           `https://blazedoutfitters.com/shop/${product.slug}`,
      priceCurrency: "EUR",
      price:         product.price || product.regular_price,
      availability:  product.stock_status === "instock"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller:        { "@type": "Organization", name: "Blazed Outfitters" },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail product={product} />
    </>
  );
}
