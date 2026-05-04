import type { Metadata } from "next";
import { Syne, Space_Mono, Outfit } from "next/font/google";
import MaryJanePage from "./MaryJanePage";

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-mj-syne",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-mj-mono",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-mj-outfit",
  display: "swap",
});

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
  return (
    <div
      className={`${syne.variable} ${spaceMono.variable} ${outfit.variable}`}
      style={{ background: "#0a0a0f" }}
    >
      <MaryJanePage />
    </div>
  );
}
