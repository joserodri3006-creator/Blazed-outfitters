import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "blazedoutfitters.com",
      },
    ],
  },
  async redirects() {
    return [
      { source: "/produkt/:slug*",           destination: "/shop/:slug*",      permanent: true  },
      { source: "/produkt-kategorie/:slug*", destination: "/shop?tag=:slug*",  permanent: true  },
      { source: "/shop/page/:num",           destination: "/shop",             permanent: true  },
      { source: "/magazin",                  destination: "/",                 permanent: false },
    ];
  },
};

export default nextConfig;
