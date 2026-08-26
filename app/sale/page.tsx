import type { Metadata } from "next";
import { getSaleProducts, maxDiscountPercent } from "@/lib/woocommerce";
import SalePage from "./SalePage";

export const dynamic = "force-dynamic";

const TITLE = "Sale – Platz für Neues | Blazed Outfitters";
const DESCRIPTION =
  "Ausgewählte Styles jetzt stark reduziert. Nur bis 13.09 oder solange der Vorrat reicht – bei Blazed Outfitters. Jetzt sichern.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://blazedoutfitters.com/sale" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
  },
};

// Campaign end: 13.09.2026, 23:59 CEST (== 21:59 UTC)
export const SALE_END_ISO = "2026-09-13T21:59:00.000Z";

export default async function Sale() {
  const products = await getSaleProducts().catch(() => []);
  const maxDiscount = maxDiscountPercent(products);

  return (
    <SalePage
      products={products}
      maxDiscount={maxDiscount}
      saleEndIso={SALE_END_ISO}
    />
  );
}
