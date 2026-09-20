import type { Metadata } from "next";
import MaryJanePage from "./MaryJanePage";
import { getProductsByTag } from "@/lib/woocommerce";
import { getSupabaseProducts } from "@/lib/supabase";

// Product data (getSupabaseProducts / getProductsByTag) is fetched live from
// Founder OS on every request — without this, Next.js would statically
// generate this page once and Vercel would serve that frozen snapshot
// indefinitely, hiding any product added/changed after the last deploy.
// See app/shop/page.tsx for the same fix with a confirmed production case.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Blazed Outfitters · Mary Jane Berlin 2026 — Stand E36" },
  description:
    "Blazed Outfitters am Stand E36, Halle Nord. 11.–14. Juni 2026, Messe Berlin. Exklusive Drops, 15% Rabattcode & Gratis-Geschenk für alle Besucher.",
  alternates: { canonical: "https://blazedoutfitters.com/mary-jane-2026" },
  openGraph: {
    type: "website",
    title: "Blazed Outfitters · Mary Jane Berlin 2026 — Stand E36",
    description:
      "Blazed Outfitters am Stand E36, Halle Nord. 11.–14. Juni 2026, Messe Berlin. Exklusive Drops, 15% Rabattcode & Gratis-Geschenk für alle Besucher.",
    images: [{ url: "https://blazedoutfitters.com/photos/berlin-hero.jpg", width: 1200, height: 630 }],
  },
};

const eventSchema = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Blazed Outfitters · Mary Jane Berlin 2026",
  description:
    "Blazed Outfitters am Stand E36, Halle Nord der Mary Jane Berlin 2026. Exklusive Capsule Collection, Live-Printing, Gewinnrad und 15% Rabattcode für alle Besucher.",
  startDate: "2026-06-11T10:00:00+02:00",
  endDate: "2026-06-14T18:00:00+02:00",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "Messe Berlin — Halle Nord",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Hammarskjöldplatz",
      addressLocality: "Berlin",
      postalCode: "14055",
      addressCountry: "DE",
    },
  },
  organizer: {
    "@type": "Organization",
    name: "Blazed Outfitters",
    url: "https://blazedoutfitters.com",
  },
  image: "https://blazedoutfitters.com/photos/berlin-hero.jpg",
  url: "https://blazedoutfitters.com/mary-jane-2026",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Wann und wo findet die Mary Jane Berlin 2026 statt?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Die Mary Jane Berlin 2026 findet vom 11. bis 14. Juni 2026 auf der Messe Berlin statt (Halle Nord, Eingang Nord, Hammarskjöldplatz, 14055 Berlin).",
      },
    },
    {
      "@type": "Question",
      name: "Wo genau ist der Stand von Blazed Outfitters?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ihr findet Blazed Outfitters am Stand E36 in der Halle Nord.",
      },
    },
    {
      "@type": "Question",
      name: "Was gibt es am Stand?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Live-Printing-Vorführungen (DTF, Lasergravur, Sublimation), exklusive Messe-Drops der Capsule Collection SS26, ein Gewinnrad mit Rabatten bis hin zu kostenlosen Hoodies, B2B-Beratung für Brands und ein offener Community-Treffpunkt.",
      },
    },
    {
      "@type": "Question",
      name: "Wie bekomme ich den 15% Rabattcode?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Trag deine E-Mail-Adresse in das Formular auf dieser Seite ein. Du erhältst deinen persönlichen Code sofort angezeigt und zusätzlich per E-Mail zugeschickt.",
      },
    },
    {
      "@type": "Question",
      name: "Brauche ich ein Ticket für die Mary Jane?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ja, für den Eintritt zur Mary Jane Berlin ist ein Ticket nötig (ab ca. 15 € Tagesticket, Zutritt erst ab 18 Jahren). Tickets gibt es auf maryjane-berlin.com.",
      },
    },
    {
      "@type": "Question",
      name: "Wie komme ich zur Messe Berlin?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Mit der U2 bis Theodor-Heuss-Platz oder mit S1, S41 oder S42 bis Messe Nord/ICC. Adresse: Hammarskjöldplatz, 14055 Berlin.",
      },
    },
  ],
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

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <MaryJanePage mysteryProducts={mysteryProducts} />
    </>
  );
}
