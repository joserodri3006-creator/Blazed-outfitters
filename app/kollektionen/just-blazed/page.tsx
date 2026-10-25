import type { Metadata } from "next";
import { getProductsByCollection, type WooProduct } from "@/lib/woocommerce";
import JustBlazedPage from "./JustBlazedPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "JUST BLAZED. | Blazed Outfitters | No explanation needed" },
  description:
    "JUST BLAZED. ist eine Streetwear-Kollektion über Haltung, Identität und den Mut, nichts erklären zu müssen.",
  alternates: { canonical: "https://blazedoutfitters.com/kollektionen/just-blazed" },
  openGraph: {
    type: "website",
    url: "https://blazedoutfitters.com/kollektionen/just-blazed",
    title: "JUST BLAZED. – No explanation needed.",
    description: "Eine Kollektion in vier Kapiteln. Klarer Look. Eigene Haltung.",
    images: [
      {
        url: "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_collage.jpg",
        alt: "JUST BLAZED. Kollektion",
      },
    ],
  },
};

export default async function JustBlazedCollectionPage() {
  const includeDrafts = process.env.VERCEL_ENV !== "production";
  const products = await getProductsByCollection("just_blazed", includeDrafts).catch(() => [] as WooProduct[]);
  return <JustBlazedPage products={products} />;
}
