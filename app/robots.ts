import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/cart", "/checkout", "/api/", "/konto/"],
      },
    ],
    sitemap: "https://blazedoutfitters.com/sitemap.xml",
  };
}
