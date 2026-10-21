import { MetadataRoute } from "next";
import { getProducts } from "@/lib/woocommerce";
import { ARTICLES } from "@/lib/magazin";

const BASE = "https://blazedoutfitters.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Static pages
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE,                        lastModified: new Date(), changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE}/shop`,              lastModified: new Date(), changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE}/sale`,              lastModified: new Date(), changeFrequency: "daily",   priority: 0.9 },
    { url: `${BASE}/kollektionen`,                       lastModified: new Date(), changeFrequency: "weekly",  priority: 0.6 },
    { url: `${BASE}/kollektionen/just-blazed`,          lastModified: new Date(), changeFrequency: "weekly",  priority: 0.8 },
    { url: `${BASE}/kollektionen/jasis-drama`,          lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/magazin`,           lastModified: new Date(), changeFrequency: "weekly",  priority: 0.7 },
    { url: `${BASE}/lookbook`,          lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/story`,             lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/bio`,               lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/mary-jane-2026`,    lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/kundenservice`,     lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE}/bewertungen`,       lastModified: new Date(), changeFrequency: "weekly",  priority: 0.5 },
    { url: `${BASE}/impressum`,         lastModified: new Date(), changeFrequency: "yearly",  priority: 0.2 },
    { url: `${BASE}/datenschutz`,       lastModified: new Date(), changeFrequency: "yearly",  priority: 0.2 },
    { url: `${BASE}/agb`,               lastModified: new Date(), changeFrequency: "yearly",  priority: 0.2 },
  ];

  // Magazine articles
  const magazinRoutes: MetadataRoute.Sitemap = ARTICLES.map((a) => ({
    url: `${BASE}/magazin/${a.slug}`,
    lastModified: new Date(a.date),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  // Dynamic product pages
  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await getProducts();
    productRoutes = products.map((p) => ({
      url: `${BASE}/shop/${p.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    // If WooCommerce is unreachable during build, skip products
  }

  return [...staticRoutes, ...magazinRoutes, ...productRoutes];
}
