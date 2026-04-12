import type { Metadata } from "next";
import { getProductsFiltered } from "@/lib/woocommerce";
import ShopPage from "@/app/components/ShopPage";

export const metadata: Metadata = {
  title: "Shop – Premium Streetwear kaufen",
  description: "Premium Streetwear online kaufen bei Blazed Outfitters. Oversized Hoodies, Streetwear Jacken, T-Shirts & mehr im minimalistischen Dark-Aesthetic-Stil. Kostenloser Versand.",
  alternates: { canonical: "https://blazedoutfitters.com/shop" },
};

export default async function Shop() {
  const { products, total } = await getProductsFiltered({
    per_page: 12,
    page: 1,
    orderby: "popularity",
    order: "desc",
  });

  return <ShopPage initialProducts={products} initialTotal={total} />;
}
