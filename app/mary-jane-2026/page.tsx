import type { Metadata } from "next";
import MaryJanePage from "./MaryJanePage";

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

export default function MaryJane2026() {
  return <MaryJanePage />;
}
