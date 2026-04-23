import type { Metadata } from "next";
import ZusammenarbeitPage from "@/app/components/ZusammenarbeitPage";

export const metadata: Metadata = {
  title: { absolute: "Zusammenarbeit – Blazed Outfitters | Wholesale, Custom Merch, Collabs & Affiliate" },
  description: "Werde Partner von Blazed Outfitters. Wholesale ab 10 Stück, Custom Merch, eigene Marke aufbauen, Feature Kollektion oder Affiliate. Alles aus Frankfurt.",
  alternates: { canonical: "https://blazedoutfitters.com/zusammenarbeit" },
  openGraph: {
    type: "website",
    url: "https://blazedoutfitters.com/zusammenarbeit",
    title: "Zusammenarbeit – Blazed Outfitters",
    description: "Wholesale, Custom Merch, eigene Marke, Feature Kollektion oder Affiliate. 5 Wege zur Zusammenarbeit mit Blazed Outfitters × Brandary × Droplane.",
  },
};

export default function Page() {
  return <ZusammenarbeitPage />;
}
