import type { Metadata } from "next";
import { getProductsFiltered } from "@/lib/woocommerce";
import ShopPage from "@/app/components/ShopPage";

// Without this, Next.js statically generates this page at build time and
// Vercel serves that frozen snapshot indefinitely (confirmed in production:
// x-vercel-cache: HIT with an `age` header matching the last deploy almost
// to the second). New products added in Founder OS after a deploy — e.g.
// the "Blazed Outfitters - Shorts" and "BO Original Jogginhose" products
// added 2026-09-18, six days after the last deploy — never show up on
// /shop until the next code deploy forces a rebuild. force-dynamic makes
// this route render on every request instead, matching the "/", "/sale",
// and API routes which already have this set for the same reason.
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
