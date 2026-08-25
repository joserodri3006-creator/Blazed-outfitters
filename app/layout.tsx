import type { Metadata } from "next";
import Link from "next/link";
import Nav from "@/app/components/Nav";
import CookieBanner from "@/app/components/CookieBanner";
import GoogleAnalytics from "@/app/components/GoogleAnalytics";
import MicrosoftClarity from "@/app/components/MicrosoftClarity";
import ClickTracker from "@/app/components/ClickTracker";
import PromoBanner from "@/app/components/PromoBanner";
import { CartProvider } from "@/context/CartContext";
import NewsletterPopup from "@/app/components/NewsletterPopup";
import shopConfig from "@/shop.config";
import "./globals.css";

const { seo, legal, social, trustBadges, footerColumns, features, theme } = shopConfig;

/* ── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  metadataBase: new URL(seo.baseUrl),
  title: {
    default:  seo.defaultTitle,
    template: seo.titleTemplate,
  },
  description: seo.description,
  authors:  [{ name: shopConfig.name }],
  creator:  shopConfig.name,
  openGraph: {
    type:        "website",
    locale:      seo.locale,
    url:         seo.baseUrl,
    siteName:    shopConfig.name,
    title:       seo.defaultTitle,
    description: seo.description,
    images: [{ url: seo.ogImage, width: 1200, height: 630, alt: shopConfig.name }],
  },
  twitter: {
    card:        "summary_large_image",
    title:       shopConfig.name,
    description: seo.description,
    images:      [seo.ogImage],
  },
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  alternates: { canonical: seo.baseUrl },
};

/* ── Social icons ───────────────────────────────────────────────────────── */

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  instagram: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  ),
  tiktok: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z" />
    </svg>
  ),
  pinterest: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.23-5.22 1.23-5.22s-.31-.63-.31-1.56c0-1.46.85-2.55 1.9-2.55.9 0 1.33.67 1.33 1.48 0 .9-.58 2.25-.87 3.5-.25 1.05.52 1.9 1.54 1.9 1.84 0 3.08-2.37 3.08-5.18 0-2.14-1.44-3.75-4.05-3.75-2.95 0-4.78 2.21-4.78 4.67 0 .85.24 1.44.62 1.9.17.2.2.28.14.51-.04.17-.15.57-.19.73-.06.24-.24.32-.44.23-1.24-.51-1.82-1.87-1.82-3.4 0-2.52 2.12-5.55 6.32-5.55 3.38 0 5.61 2.45 5.61 5.09 0 3.49-1.94 6.1-4.79 6.1-.96 0-1.86-.52-2.17-1.1l-.62 2.38c-.22.86-.82 1.94-1.23 2.59.93.28 1.91.43 2.93.43 5.52 0 10-4.48 10-10S17.52 2 12 2z" />
    </svg>
  ),
};

const SOCIALS = (Object.entries(social) as [string, string | undefined][])
  .filter(([, href]) => href && SOCIAL_ICONS[href === undefined ? "" : ""])
  .map(([platform, href]) => ({ label: platform, href: href!, icon: SOCIAL_ICONS[platform] }))
  .filter((s) => s.icon);

/* ── Footer ─────────────────────────────────────────────────────────────── */

function Footer() {
  return (
    <footer className="bg-paper2 border-t border-paper3">

      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">

        {/* Brand column */}
        <div className="col-span-2 md:col-span-1">
          <p className="font-heading text-xl tracking-widest uppercase text-ink mb-2">
            {shopConfig.name}
          </p>
          <p className="font-body text-xs text-ink3 leading-relaxed mb-6">
            {shopConfig.tagline} — Frankfurt am Main, {shopConfig.founded}
          </p>
          <div className="flex items-center gap-4">
            {(Object.entries(social) as [string, string | undefined][])
              .filter(([platform, href]) => href && SOCIAL_ICONS[platform])
              .map(([platform, href]) => (
                <a
                  key={platform}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={platform}
                  className="text-ink3 hover:text-ink transition-colors"
                >
                  {SOCIAL_ICONS[platform]}
                </a>
              ))}
          </div>
        </div>

        {/* Dynamic footer columns */}
        {footerColumns.map((col) => (
          <div key={col.heading}>
            <p className="font-body text-[9px] tracking-[0.3em] uppercase text-sage mb-4">
              {col.heading}
            </p>
            <ul className="space-y-2.5">
              {col.links.map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="font-body text-xs text-ink3 hover:text-ink transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Trust badges */}
      <div className="border-t border-paper3">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-center md:justify-between gap-4">
          {trustBadges.map(({ icon, label }) => (
            <div key={label} className="flex items-center gap-2">
              <span className="text-base leading-none">{icon}</span>
              <span className="font-body text-[10px] tracking-wider uppercase text-ink3">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Legal row */}
      <div className="border-t border-paper3">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="font-body text-[10px] text-ink3">
            © {legal.copyrightYear} {shopConfig.name} · {legal.companyName}
          </p>
          <div className="flex items-center gap-4 flex-wrap justify-center">
            {[
              { label: "Impressum",   href: "/impressum" },
              { label: "Datenschutz", href: "/datenschutz" },
              { label: "AGB",         href: "/agb" },
              { label: "Cookies",     href: "/cookies" },
            ].map(({ label, href }) => (
              <Link key={href} href={href} className="font-body text-[10px] text-ink3 hover:text-ink transition-colors">
                {label}
              </Link>
            ))}
          </div>
        </div>
      </div>

    </footer>
  );
}

/* ── Root Layout ─────────────────────────────────────────────────────────── */

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={seo.lang} className="h-full">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ClothingStore",
              name:        shopConfig.name,
              url:         seo.baseUrl,
              description: seo.description,
              slogan:      shopConfig.tagline,
              logo:        seo.logoUrl,
              image:       `${seo.baseUrl}/og-image.jpg`,
              address: { "@type": "PostalAddress", addressCountry: "DE" },
              priceRange: "€€",
              sameAs: Object.values(social).filter(Boolean),
            }),
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/google-font-display */}
        <link href={theme.fonts.googleFontsUrl} rel="stylesheet" />
        {features.googleTranslate && (
          <>
            {/* eslint-disable-next-line @next/next/no-sync-scripts */}
            <script dangerouslySetInnerHTML={{ __html: `
              function googleTranslateElementInit() {
                var opts = { pageLanguage: '${seo.lang}', includedLanguages: 'en,es', layout: google.translate.TranslateElement.InlineLayout.SIMPLE, autoDisplay: false };
                new google.translate.TranslateElement(opts, 'google_translate_element');
                new google.translate.TranslateElement(opts, 'google_translate_element_mobile');
              }
            `}} />
            {/* eslint-disable-next-line @next/next/no-sync-scripts */}
            <script src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit" />
          </>
        )}
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink antialiased">
        <CartProvider>
          {features.promoBanner && <PromoBanner />}
          <Nav />
          {children}
          <Footer />
          {features.cookieBanner && <CookieBanner />}
          <GoogleAnalytics />
          <MicrosoftClarity />
          <ClickTracker />
          <NewsletterPopup />
        </CartProvider>
      </body>
    </html>
  );
}
