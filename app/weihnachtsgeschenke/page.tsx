import type { Metadata } from "next";
import { getProducts } from "@/lib/woocommerce";
import WeihnachtsgeschenkePage, { giftGuideSnowCss } from "./WeihnachtsgeschenkePage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Geschenke mit Haltung · Blazed Outfitters",
  description: "Weihnachtliche Geschenkideen von Blazed Outfitters: Streetwear, kleine Geschenke, Gutscheine und die Highnachtsmarkt Edition.",
  robots: { index: false, follow: false },
};

export default async function WeihnachtsgeschenkeRoute() {
  const products = await getProducts().catch(() => []);
  return <><style dangerouslySetInnerHTML={{ __html: giftGuideSnowCss }} /><WeihnachtsgeschenkePage products={products} /></>;
}
