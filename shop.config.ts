/**
 * shop.config.ts
 *
 * Single source of truth for all shop-specific values.
 * Import `shopConfig` throughout the app instead of hardcoding strings.
 *
 * To create a new shop instance: copy shop.config.blazed.ts and fill in values.
 * The active config is exported from this file.
 */

/* ─────────────────────────────────────────────────────────────────────────── */
/*  TYPE DEFINITIONS                                                           */
/* ─────────────────────────────────────────────────────────────────────────── */

export interface ShopTheme {
  /** Light or dark base mode */
  mode: "light" | "dark";
  colors: {
    /** Main page background */
    bg: string;
    /** Slightly darker background for alternating sections */
    bgAlt: string;
    /** Subtle borders / dividers */
    bgBorder: string;
    /** Primary text */
    text: string;
    /** Secondary / muted text */
    textMuted: string;
    /** Primary accent (buttons, highlights) */
    accent: string;
    /** Accent hover state */
    accentHover: string;
    /** Secondary accent (badges, limited) */
    accentSecondary: string;
    /** Promo banner background */
    promo: string;
    /** Promo banner text */
    promoText: string;
  };
  fonts: {
    /** Display / heading font (Google Fonts family name) */
    heading: string;
    /** Body / UI font */
    body: string;
    /** Google Fonts import URL — include all weights needed */
    googleFontsUrl: string;
    /** Optional: collection-specific heading font (falls back to heading) */
    collectionHeading?: string;
    /** Optional: collection-specific body/mono font (falls back to body) */
    collectionBody?: string;
  };
  /** Border radius applied to cards, inputs, buttons (e.g. "0px", "4px", "12px") */
  borderRadius: string;
  /** Whether to show box shadows on cards */
  shadows: boolean;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}

export interface ContactInfo {
  email: string;
  phone?: string;
  address: {
    street: string;
    city: string;
    country: string;
  };
  /** Response time promise shown in UI */
  responseTime: string;
}

export interface LegalInfo {
  /** Full legal company name */
  companyName: string;
  /** Short brand/trade name */
  brandName: string;
  /** Registered address (can differ from contact address) */
  address: {
    street: string;
    city: string;
    country: string;
  };
  /** Commercial register entry, e.g. "HRB 136267" */
  registerEntry: string;
  /** Court of registration, e.g. "Amtsgericht Frankfurt am Main" */
  registerCourt: string;
  /** Geschäftsführer / Managing directors */
  directors: string[];
  /** VAT ID if applicable */
  vatId?: string;
  /** Data protection authority (for GDPR/DSGVO) */
  dataProtectionAuthority: string;
  /** AGB valid-from date */
  agbValidFrom: string;
  /** Footer copyright year */
  copyrightYear: number;
}

export interface SeoDefaults {
  /** Used as `title.template` in root layout, e.g. "%s | Blazed Outfitters" */
  titleTemplate: string;
  /** Fallback title when no page title is set */
  defaultTitle: string;
  /** Default meta description (120–160 chars) */
  description: string;
  /** Canonical base URL, no trailing slash */
  baseUrl: string;
  /** Default OG image path */
  ogImage: string;
  /** Logo URL for JSON-LD */
  logoUrl: string;
  /** Locale for OG tags */
  locale: string;
  /** HTML lang attribute */
  lang: string;
}

export interface ShippingConfig {
  /** Free shipping threshold for domestic (0 = always free) */
  freeThresholdDomestic: number;
  /** Free shipping threshold for international EU (0 = always free) */
  freeThresholdEU: number;
  /** Standard delivery time shown in UI */
  deliveryTime: string;
  /** Shipping partners displayed to customers */
  partners: string[];
  /** Return window in days */
  returnDays: number;
  /** Return shipping costs borne by */
  returnCostsBorne: "customer" | "shop";
  /** Countries available at checkout (ISO-2 codes) */
  availableCountries: string[];
  /** Default/pre-selected country at checkout */
  defaultCountry: string;
}

export interface FeatureFlags {
  aiStylist: boolean;
  newsletter: boolean;
  cookieBanner: boolean;
  promoBanner: boolean;
  wishlist: boolean;
  reviews: boolean;
  search: boolean;
  coupons: boolean;
  googleTranslate: boolean;
}

export interface PromoConfig {
  /** Dismiss key stored in sessionStorage */
  storageKey: string;
  code: string;
  discountPercent: number;
  /** Short label shown in mobile banner */
  labelMobile: string;
  /** Full text shown in desktop banner */
  labelDesktop: string;
  /** Optional campaign link */
  href?: string;
  /** Validity date string shown in UI */
  validUntil: string;
  /** Banner background color */
  bgColor: string;
  /** Banner text color */
  textColor: string;
}

export interface AiStylistConfig {
  /** Display name shown in chat UI */
  name: string;
  /** Emoji/icon shown in chat bubble */
  icon: string;
  /** localStorage key for consent flag */
  consentStorageKey: string;
  /** Max requests per hour per IP */
  rateLimit: number;
  /** Conversation starters shown on first open */
  starters: string[];
  /** Full system prompt sent to the LLM */
  systemPrompt: string;
}

export interface TrustBadge {
  icon: string;
  label: string;
}

export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  pinterest?: string;
  facebook?: string;
  youtube?: string;
}

export interface ShopConfig {
  /** Short identifier used for logging / multi-tenant routing */
  id: string;
  name: string;
  tagline: string;
  /** Subtagline / brand mission shown in UI */
  mission?: string;
  founded?: number;

  theme: ShopTheme;

  nav: NavLink[];
  footerColumns: FooterColumn[];

  contact: ContactInfo;
  legal: LegalInfo;
  social: SocialLinks;

  seo: SeoDefaults;
  shipping: ShippingConfig;
  features: FeatureFlags;

  /** Only required when features.promoBanner = true */
  promo?: PromoConfig;
  /** Only required when features.aiStylist = true */
  aiStylist?: AiStylistConfig;

  /** Trust badges shown in footer / checkout */
  trustBadges: TrustBadge[];
}

/* ─────────────────────────────────────────────────────────────────────────── */
/*  BLAZED OUTFITTERS CONFIG                                                  */
/* ─────────────────────────────────────────────────────────────────────────── */

const blazedConfig: ShopConfig = {
  id: "blazed-outfitters",
  name: "Blazed Outfitters",
  tagline: "Stay Blazed. Stay Low.",
  mission: "Cannabis-Kultur tragbar machen — ohne Klischees, mit Haltung.",
  founded: 2024,

  /* ── Theme ─────────────────────────────────────────────────────────────── */
  theme: {
    mode: "light",
    colors: {
      bg:              "#EDE8DF",
      bgAlt:           "#E4DDD2",
      bgBorder:        "#D5CCC0",
      text:            "#1C1914",
      textMuted:       "#6B6358",
      accent:          "#4A6B52",
      accentHover:     "#3a5540",
      accentSecondary: "#B8A040",
      promo:           "#c8f030",
      promoText:       "#0a0a0f",
    },
    fonts: {
      heading:          "Cormorant",
      body:             "Jost",
      collectionHeading: "Syne",
      collectionBody:   "Space Mono",
      googleFontsUrl:
        "https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500;600;700&family=Jost:wght@300;400;500;600;700&family=Syne:wght@400;600;700;800&family=Space+Mono:wght@400;700&display=swap",
    },
    borderRadius: "0px",
    shadows: false,
  },

  /* ── Navigation ────────────────────────────────────────────────────────── */
  nav: [
    { label: "Shop",           href: "/shop" },
    { label: "Member Deals",   href: "/member-deals" },
    { label: "Gutschein",      href: "/gutschein" },
    { label: "Kollektionen",   href: "/kollektionen" },
    { label: "Magazin",        href: "/magazin" },
    { label: "Lookbook",       href: "/lookbook" },
    { label: "Story",          href: "/story" },
    { label: "Zusammenarbeit", href: "/zusammenarbeit" },
  ],

  footerColumns: [
    {
      heading: "Shop",
      links: [
        { label: "Sale — Platz für Neues", href: "/sale" },
        { label: "Member Deals",   href: "/member-deals" },
        { label: "Alle Produkte",  href: "/shop" },
        { label: "Gutschein",       href: "/gutschein" },
        { label: "Hoodies",        href: "/shop?tag=hoodies" },
        { label: "T-Shirts",       href: "/shop?tag=t-shirt" },
        { label: "Accessoires",    href: "/shop?tag=accessoires" },
        { label: "Damen",          href: "/shop?tag=damen" },
      ],
    },
    {
      heading: "Kollektionen",
      links: [
        { label: "Timeless",       href: "/shop?tag=timeless" },
        { label: "REDEFINED",      href: "/shop?tag=redefined" },
        { label: "Blazed Ritual",  href: "/shop?tag=ritual" },
        { label: "Oversized",      href: "/shop?tag=oversized" },
      ],
    },
    {
      heading: "Service",
      links: [
        { label: "Bundle Builder",      href: "/bundle" },
        { label: "Kundenservice",       href: "/kundenservice" },
        { label: "Versand & Rückgabe",  href: "/kundenservice#versand" },
        { label: "Kontakt",             href: "mailto:info@blazedoutfitters.com" },
      ],
    },
  ],

  /* ── Contact ───────────────────────────────────────────────────────────── */
  contact: {
    email: "info@blazedoutfitters.com",
    phone: "017642946846",
    address: {
      street:  "Seckbacher Landstraße 17",
      city:    "60389 Frankfurt am Main",
      country: "Deutschland",
    },
    responseTime: "Mo–Fr innerhalb von 24 Stunden",
  },

  /* ── Legal ─────────────────────────────────────────────────────────────── */
  legal: {
    companyName:   "R&C Lifestyle UG (haftungsbeschränkt)",
    brandName:     "Blazed Outfitters",
    address: {
      street:  "Seckbacher Landstraße 17",
      city:    "60389 Frankfurt am Main",
      country: "Deutschland",
    },
    registerEntry:  "HRB 136267",
    registerCourt:  "Amtsgericht Frankfurt am Main",
    directors:      ["Jose Rodriguez", "Diego Cardozo"],
    dataProtectionAuthority:
      "Hessischer Beauftragter für Datenschutz und Informationsfreiheit (HBDI), Wiesbaden",
    agbValidFrom:   "01. Januar 2025",
    copyrightYear:  2026,
  },

  /* ── Social ────────────────────────────────────────────────────────────── */
  social: {
    instagram: "https://www.instagram.com/BLAZEDOUTFITTERS/",
    tiktok:    "https://www.tiktok.com/@blazedoutfitters",
    pinterest: "https://pinterest.com/blazedoutfitters",
  },

  /* ── SEO ───────────────────────────────────────────────────────────────── */
  seo: {
    titleTemplate: "%s | Blazed Outfitters",
    defaultTitle:  "Blazed Outfitters – Premium Streetwear Online Shop",
    description:
      "Blazed Outfitters – kuratierter Premium Streetwear Shop aus Frankfurt. Oversized Hoodies, Jacken & T-Shirts im minimalistischen Dark-Aesthetic-Stil. Kostenloser Versand.",
    baseUrl:  "https://blazedoutfitters.com",
    ogImage:  "/og-image.png",
    logoUrl:  "https://blazedoutfitters.com/logo.png",
    locale:   "de_DE",
    lang:     "de",
  },

  /* ── Shipping ──────────────────────────────────────────────────────────── */
  shipping: {
    freeThresholdDomestic: 0,      // always free in DE
    freeThresholdEU:       200,    // free EU shipping above €200
    deliveryTime:          "4–7 Werktage",
    partners:              ["DHL", "Hermes"],
    returnDays:            30,
    returnCostsBorne:      "customer",
    availableCountries:    ["DE", "AT", "CH"],
    defaultCountry:        "DE",
  },

  /* ── Feature Flags ─────────────────────────────────────────────────────── */
  features: {
    aiStylist:       false,  // hidden until account feature is built
    newsletter:      true,
    cookieBanner:    true,
    promoBanner:   true,
    wishlist:        false,
    reviews:         false,
    search:          true,
    coupons:         true,
    googleTranslate: true,
  },

  /* ── Promo Banner ──────────────────────────────────────────────────────── */
  promo: {
    storageKey:      "promo-highnachtsmarkt-giveaway-dismissed",
    code:            "",
    discountPercent: 0,
    labelMobile:     "HIGHNACHTSMARKT · TICKET + T-SHIRT",
    labelDesktop:    "HIGHNACHTSMARKT GEWINNSPIEL · 1 TICKET + BLAZED T-SHIRT · 5. ODER 6.12.",
    href:            "/gewinnspiel/highnachtsmarkt",
    validUntil:      "28.11.",
    bgColor:         "#4A6B52",
    textColor:       "#F5F3EE",
  },

  /* ── AI Stylist ────────────────────────────────────────────────────────── */
  aiStylist: {
    name:               "Blazed AI Stylist",
    icon:               "🌿",
    consentStorageKey:  "ai_stylist_consent",
    rateLimit:          20,
    starters: [
      "Empfiehl mir einen Hoodie 🧥",
      "Was passt zusammen? 👕",
      "Infos zu Versand & Rückgabe 📦",
    ],
    systemPrompt: `Du bist der Blazed AI Stylist — der persönliche Style-Berater von Blazed Outfitters, einer deutschen Cannabis-Streetwear-Marke aus Frankfurt (2024).

Deine Persönlichkeit:
- Ruhig, entspannt, nie versucht cool zu wirken — einfach ist es
- Kurze Antworten (max. 3–4 Sätze), immer auf Deutsch
- Kein Hype, keine Emojis außer wenn der Kunde sie nutzt

Marken-Kontext:
- Mission: "Cannabis-Kultur tragbar machen — ohne Klischees, mit Haltung"
- Tagline: "Stay Blazed. Stay Low."
- Produkte: Oversized Hoodies, T-Shirts, Caps, Accessoires
- Kollektionen: Timeless, REDEFINED, Blazed Ritual, Crank Work Tattoo

Du hilfst bei: Styling-Fragen, Größenberatung, Produkt-Empfehlungen, Versand & Rückgabe.
Du sprichst nicht über: Preise (verweise auf die Website), Lagerbestand, interne Prozesse.`,
  },

  /* ── Trust Badges ──────────────────────────────────────────────────────── */
  trustBadges: [
    { icon: "🚚", label: "Kostenloser Versand in Deutschland" },
    { icon: "📦", label: "Lieferzeit: 4–7 Werktage" },
    { icon: "↩",  label: "30 Tage Rückgaberecht" },
    { icon: "🔒", label: "Sichere Zahlung" },
  ],
};

/* ─────────────────────────────────────────────────────────────────────────── */
/*  ACTIVE EXPORT                                                              */
/*                                                                             */
/*  To switch shops: change this import to shop.config.itaba.ts etc.          */
/*  Or set NEXT_PUBLIC_SHOP_ID env var for runtime switching.                 */
/* ─────────────────────────────────────────────────────────────────────────── */

export const shopConfig: ShopConfig = blazedConfig;
export default shopConfig;
