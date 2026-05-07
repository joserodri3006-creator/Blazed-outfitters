import type { Metadata } from "next";
import MaryJanePage from "./MaryJanePage";
import { getProductsByTag } from "@/lib/woocommerce";
import { getSupabaseProducts } from "@/lib/supabase";

export const metadata: Metadata = {
  title: { absolute: "Blazed Outfitters — Mary Jane Berlin 2026" },
  description:
    "Besuche Blazed Outfitters auf der Mary Jane Berlin 2026. 11.–14. Juni, Messe Berlin. Streetwear, Live-Printing, exklusive Drops.",
  alternates: { canonical: "https://blazedoutfitters.com/mary-jane-2026" },
  openGraph: {
    type: "website",
    title: "Blazed Outfitters — Mary Jane Berlin 2026",
    description:
      "Besuche Blazed Outfitters auf der Mary Jane Berlin 2026. 11.–14. Juni, Messe Berlin. Streetwear, Live-Printing, exklusive Drops.",
  },
};

export default async function MaryJane2026() {
  const [sbAll, wcProducts] = await Promise.all([
    getSupabaseProducts().catch(() => []),
    getProductsByTag("mary-jane").catch(() => []),
  ]);

  // Match by tag slug OR by name (covers missing tag assignments)
  const sbProducts = sbAll.filter(
    (p) =>
      p.tags.some((t) => t.slug === "mary-jane") ||
      p.name.toLowerCase().includes("mary jane")
  );

  const mysteryProducts = [...sbProducts, ...wcProducts]
    .filter((p) => p.images.length > 0)
    .map((p) => ({
      src:           p.images[0].src,
      alt:           p.name,
      slug:          p.slug,
      name:          p.name,
      price:         p.price,
      regular_price: p.regular_price,
    }));

  return <MaryJanePage mysteryProducts={mysteryProducts} />;
}
