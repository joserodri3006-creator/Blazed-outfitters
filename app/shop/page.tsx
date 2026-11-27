import type { Metadata } from "next";
import { getProductsFiltered } from "@/lib/woocommerce";
import ShopPage from "@/app/components/ShopPage";

// Product data must be read at request time. A build can run without the
// production Supabase environment and must never freeze an empty shop page.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Shop – Blazed Outfitters | Cannabis Streetwear & Accessoires" },
  description: "Entdecke 176+ Produkte: Hoodies, T-Shirts, Caps & mehr. Bio-Baumwolle, faire Produktion. Kostenloser Versand in Deutschland.",
  alternates: { canonical: "https://blazedoutfitters.com/shop" },
};

export default async function Shop() {
  const { products, total } = await getProductsFiltered({
    per_page: 12,
    page: 1,
    orderby: "popularity",
    order: "desc",
  }).catch(() => ({ products: [], total: 0 }));

  return <ShopPage initialProducts={products} initialTotal={total} />;
}
