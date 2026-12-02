import type { Metadata } from "next";
import { cookies } from "next/headers";
import { getProducts } from "@/lib/woocommerce";
import { hasGiftGuideAccess, WEIHNACHTSGESCHENKE_COOKIE } from "@/lib/gift-guide-access";
import WeihnachtsgeschenkeGate from "./WeihnachtsgeschenkeGate";
import WeihnachtsgeschenkePage, { giftGuideSnowCss } from "./WeihnachtsgeschenkePage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Geschenke mit Haltung · Blazed Outfitters",
  description: "Weihnachtliche Geschenkideen von Blazed Outfitters: Streetwear, kleine Geschenke, Gutscheine und die Highnachtsmarkt Edition.",
  robots: { index: false, follow: false },
};

export default async function WeihnachtsgeschenkeRoute() {
  const cookieStore = await cookies();
  const hasAccess = hasGiftGuideAccess(cookieStore.get(WEIHNACHTSGESCHENKE_COOKIE)?.value);

  if (!hasAccess) return <WeihnachtsgeschenkeGate />;

  const products = await getProducts().catch(() => []);
  return <><style dangerouslySetInnerHTML={{ __html: giftGuideSnowCss }} /><WeihnachtsgeschenkePage products={products} /></>;
}
