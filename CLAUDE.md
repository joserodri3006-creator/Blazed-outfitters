@AGENTS.md

# SEO Rules (always apply)

Every page change must consider SEO impact. Specifically:

1. **Metadata on every page** – All `page.tsx` files must export `metadata` with `title`, `description` (120–160 chars), and `alternates.canonical`. Use `title.template` from root layout so page titles stay consistent.
2. **noindex pages** – Cart, checkout, and all legal pages (impressum, datenschutz, agb, cookies) must have `robots: { index: false, follow: false }`.
3. **Structured data (JSON-LD)** – Product pages must include a `Product` schema. The root layout includes an `Organization`/`ClothingStore` schema.
4. **OG / Twitter cards** – Root layout covers global defaults. Override `openGraph.images` on pages with unique visuals (e.g. product pages).
5. **Sitemap** – `app/sitemap.ts` auto-includes all WooCommerce product slugs. When adding new static routes, add them to the static list in that file.
6. **Robots** – `app/robots.ts` disallows `/cart`, `/checkout`, `/api/`. Update it if new sensitive routes are added.
7. **Image alt text** – Every `<Image>` must have a descriptive `alt` attribute (never empty for content images).
8. **Semantic HTML** – Use `<h1>` once per page, `<h2>`/`<h3>` for hierarchy. Use `<article>`, `<section>`, `<nav>`, `<main>`, `<footer>` appropriately.
9. **Performance** – Prefer `priority` on above-the-fold hero images. Use `sizes` on all `<Image>` components.
10. **German locale** – `lang="de"` is set on `<html>`. Keep all user-facing copy in German unless it's an established English brand term.
