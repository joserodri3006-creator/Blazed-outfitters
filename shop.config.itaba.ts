/**
 * shop.config.itaba.ts
 *
 * Itaba — Japanische Tisch- und Wohnkultur
 * Wabi-Sabi design: warm off-white, terracotta accent, Cormorant + Karla typography.
 *
 * To activate: in shop.config.ts replace `blazedConfig` import with this file.
 */

import type { ShopConfig } from "./shop.config";

const itabaConfig: ShopConfig = {
  id: "itaba",
  name: "Itaba",
  tagline: "Japanische Tisch- und Wohnkultur.",
  mission: "Stille Schönheit für den Alltag — handgefertigte Objekte aus Japan.",
  founded: 2025,

  /* ── Theme ─────────────────────────────────────────────────────────────── */
  theme: {
    mode: "light",
    colors: {
      bg:              "#FAF8F5",   // warm off-white
      bgAlt:           "#F2EFE9",   // slightly darker for alternating sections
      bgBorder:        "#E0DAD0",   // subtle border
      text:            "#2C2C2C",   // near-black
      textMuted:       "#7A7268",   // warm grey
      accent:          "#B85C3C",   // terracotta
      accentHover:     "#9A4A2E",
      accentSecondary: "#6B7C5E",   // moss green
      promo:           "#B85C3C",
      promoText:       "#FAF8F5",
    },
    fonts: {
      heading: "Cormorant Garamond",
      body:    "Karla",
      collectionHeading: "Cormorant Garamond",
      collectionBody:    "IBM Plex Mono",
      googleFontsUrl:
        "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=Karla:wght@300;400;500;600&family=IBM+Plex+Mono:wght@300;400&display=swap",
    },
    borderRadius: "2px",   // Wabi-Sabi: minimal, almost-square
    shadows: false,
  },

  /* ── Navigation ────────────────────────────────────────────────────────── */
  nav: [
    { label: "Shop",        href: "/shop" },
    { label: "Kollektionen", href: "/kollektionen" },
    { label: "Über uns",    href: "/story" },
    { label: "Kontakt",     href: "/kontakt" },
  ],

  footerColumns: [
    {
      heading: "Shop",
      links: [
        { label: "Alle Produkte",   href: "/shop" },
        { label: "Geschirr",        href: "/shop?tag=geschirr" },
        { label: "Teekultur",       href: "/shop?tag=tee" },
        { label: "Deko & Wohnen",   href: "/shop?tag=deko" },
      ],
    },
    {
      heading: "Über Itaba",
      links: [
        { label: "Unsere Story",    href: "/story" },
        { label: "Handwerk",        href: "/handwerk" },
        { label: "Materialien",     href: "/materialien" },
      ],
    },
    {
      heading: "Service",
      links: [
        { label: "Versand",         href: "/versand" },
        { label: "Rückgabe",        href: "/rueckgabe" },
        { label: "Kontakt",         href: "mailto:hello@itaba.de" },
      ],
    },
  ],

  /* ── Contact ───────────────────────────────────────────────────────────── */
  contact: {
    email: "hello@itaba.de",
    address: {
      street:  "Placeholder Straße 1",
      city:    "10115 Berlin",
      country: "Deutschland",
    },
    responseTime: "Mo–Fr innerhalb von 48 Stunden",
  },

  /* ── Legal ─────────────────────────────────────────────────────────────── */
  legal: {
    companyName:  "Itaba GmbH",
    brandName:    "Itaba",
    address: {
      street:  "Placeholder Straße 1",
      city:    "10115 Berlin",
      country: "Deutschland",
    },
    registerEntry:  "HRB 000000",
    registerCourt:  "Amtsgericht Berlin-Charlottenburg",
    directors:      ["Placeholder Name"],
    dataProtectionAuthority:
      "Berliner Beauftragte für Datenschutz und Informationsfreiheit",
    agbValidFrom:   "01. Januar 2025",
    copyrightYear:  2026,
  },

  /* ── Social ────────────────────────────────────────────────────────────── */
  social: {
    instagram: "https://instagram.com/itaba.de",
  },

  /* ── SEO ───────────────────────────────────────────────────────────────── */
  seo: {
    titleTemplate: "%s | Itaba",
    defaultTitle:  "Itaba – Japanische Tisch- und Wohnkultur",
    description:
      "Handgefertigte japanische Keramik, Teekultur und Wohnaccessoires. Zeitlose Objekte mit Wabi-Sabi-Charakter für den bewussten Alltag.",
    baseUrl:  "https://itaba.de",
    ogImage:  "/og-image.png",
    logoUrl:  "https://itaba.de/logo.png",
    locale:   "de_DE",
    lang:     "de",
  },

  /* ── Shipping ──────────────────────────────────────────────────────────── */
  shipping: {
    freeThresholdDomestic: 80,
    freeThresholdEU:       150,
    deliveryTime:          "3–5 Werktage",
    partners:              ["DHL"],
    returnDays:            14,
    returnCostsBorne:      "customer",
    availableCountries:    ["DE", "AT", "CH"],
    defaultCountry:        "DE",
  },

  /* ── Feature Flags ─────────────────────────────────────────────────────── */
  features: {
    aiStylist:       false,
    newsletter:      true,
    cookieBanner:    true,
    promoBanner:     false,
    wishlist:        false,
    reviews:         true,
    search:          true,
    coupons:         false,
    googleTranslate: false,
  },

  /* ── Trust Badges ──────────────────────────────────────────────────────── */
  trustBadges: [
    { icon: "🇯🇵", label: "Handgefertigt in Japan" },
    { icon: "🚚",   label: "Versand ab €80 kostenlos" },
    { icon: "↩",    label: "14 Tage Rückgabe" },
    { icon: "🔒",   label: "Sichere Zahlung" },
  ],
};

export default itabaConfig;
