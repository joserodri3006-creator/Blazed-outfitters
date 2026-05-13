import type { Metadata } from "next";
import KatalogPage from "./KatalogPage";
import { getAllProducts } from "@/lib/woocommerce";

export const metadata: Metadata = {
  title: { absolute: "Produktkatalog — Blazed Outfitters" },
  robots: { index: false, follow: false },
};

export default async function Katalog() {
  const products = await getAllProducts().catch(() => []);

  const categoryMap = new Map<string, string>();
  products.forEach(p =>
    p.categories.forEach(c => categoryMap.set(c.slug, c.name))
  );
  const categories = [...categoryMap.entries()].map(([slug, name]) => ({ slug, name }));

  return <KatalogPage products={products} categories={categories} />;
}
