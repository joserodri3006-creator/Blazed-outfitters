import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "blazedoutfitters.com" },
      { protocol: "https", hostname: "**.blazedoutfitters.com" },
      { protocol: "https", hostname: "blazedoutfitters.co" },
      { protocol: "https", hostname: "**.blazedoutfitters.co" },
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
  async redirects() {
    // 🎯 EVENT TRACKING REDIRECT
    // Vor jedem Event: EVENT_CAMPAIGN in Vercel ENV ändern + redeploy (< 1 Min)
    // QR-Code auf Flyer bleibt immer gleich: blazedoutfitters.com/event
    const campaign = process.env.EVENT_CAMPAIGN || "event";

    return [
      {
        source:      "/event",
        destination: `/?utm_source=flyer&utm_medium=print&utm_campaign=${campaign}`,
        permanent:   false, // 307 — nicht permanent cachen
      },

      // Kunden-Bewertungslink: schöne Blazed-URL aus der Einladungsmail, Formular läuft in Founder OS.
      // Temporär (307), damit der Einmal-Token nie dauerhaft gecacht wird.
      {
        source:      "/bewerten/:token([a-f0-9]{64})",
        destination: "https://founder-os-theta.vercel.app/bewerten/:token",
        permanent:   false,
      },

      // WooCommerce product URL migrations
      { source: "/produkt/:slug*",           destination: "/shop/:slug*",     permanent: true },
      { source: "/produkt-kategorie/:slug*", destination: "/shop?tag=:slug*", permanent: true },
      { source: "/shop/page/:num",           destination: "/shop",            permanent: true },

      // WordPress article URL migrations → /magazin/[slug]
      { source: "/der-420-lifestyle-was-bedeutet-er-wirklich",                     destination: "/magazin/der-420-lifestyle",         permanent: true },
      { source: "/nachhaltige-mode-mehr-als-ein-trend",                            destination: "/magazin/nachhaltige-mode",           permanent: true },
      { source: "/die-besten-420-playlists",                                       destination: "/magazin/420-playlists",             permanent: true },
      { source: "/nachhaltiger-hanfanbau-umweltfreundliche-techniken",             destination: "/magazin/nachhaltiger-hanfanbau",    permanent: true },
      { source: "/magazin-potstop-die-plattform-fuer-die-cannabis-community",      destination: "/magazin/potstop-cannabis-community", permanent: true },
      { source: "/magazin-streetwear-der-zukunft",                                 destination: "/magazin/streetwear-der-zukunft",    permanent: true },
      { source: "/cannabis-kreativitaet-wie-bewusster-konsum-inspiration-foerdern-kann", destination: "/magazin/cannabis-kreativitaet", permanent: true },
    ];
  },
};

export default nextConfig;
