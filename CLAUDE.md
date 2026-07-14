@AGENTS.md

# Shop Standards (always apply)

## Versand & Rückgabe — Einheitliche Formulierung

Alle Versand- und Rückgabeangaben im Shop müssen konsistent sein. Die Quelle ist `shop.config.ts → shipping`.

| Feld               | Wert                              | Geändert am |
|--------------------|-----------------------------------|-------------|
| Versand (DE)       | Kostenlos (immer, keine Freigrenze) | –         |
| Lieferzeit         | 4–7 Werktage                      | 2026-05-27  |
| Rückgaberecht      | 30 Tage                           | –           |
| Zahlungssicherheit | SSL-gesichert                     | –           |

**Pflege-Stellen:** ShopPage.tsx Shipping-Banner · ProductDetail.tsx Akkordeon + Trust-Badges · cart/page.tsx TRUST-Array · checkout/page.tsx Trust-Items · layout.tsx Footer (via `trustBadges` aus Config) · kundenservice/page.tsx (via Config) · agb/page.tsx (manuell).

Wenn du Lieferzeit oder Rückgaberecht änderst: Erst `shop.config.ts` anpassen, dann alle manuellen Stellen (ProductDetail, cart, checkout, ShopPage, agb) synchronisieren.

## Homepage — Sektionsstruktur

1. **Mary Jane 2026 Banner** — Event-Link (temporär)
2. **Hero** — Vollbild, bg-ink
3. **Warum Blazed Outfitters?** — 5 USP-Cards, bg-paper, `lg:grid-cols-5`
4. **Shop by Kollektion** — Kollektions-Grid, bg-ink
5. **Pick Your Style** — Kategorie-Links (Hoodies, T-Shirts), bg-paper
6. **Start Here** — 4 kuratierte Produkte, bg-ink. Manuell kuratierbar über `FEATURED_SLUGS` in `app/page.tsx` (Zeile ~10). Leer = Top 4 nach Popularität.
7. **Brand Story** — bg-ink / bg-paper
8. **Lookbook** — bg-ink
9. **Newsletter** — bg-paper3

## Produktseiten — Struktur

Jede Produktseite (`ProductDetail.tsx`) enthält:
- Produktbilder mit Thumbnail-Strip
- Preis, Lagerstatus, Sterne-Rating
- Farb- und Größenwähler mit Fit-Hinweis
- „In den Warenkorb"-Button
- **„Warum dieses Piece?"**-Box (4 Bullets, über Trust-Badges)
- 4 Trust-Badges: Kostenloser Versand · Lieferzeit: 4–7 Werktage · 30 Tage Rückgabe · Sichere Zahlung
- Akkordeons: Details & Design · Material & Passform · Pflegehinweise · Versand & Rückgabe
- Ähnliche Produkte (`RelatedProducts.tsx` — 3 Cards, Server Component)

### Fit-Hinweise (automatisch aus Tags/Kategorien)
- `oversized` → "Fit: Oversized. Das Produkt fällt bewusst weiter aus."
- `hoodie` → "Fit: Bequemer Streetwear-Fit. Ideal für Layering..."
- `pullover`/`sweatshirt` → "Fit: Klassischer Streetwear-Fit..."
- `t-shirt`/`shirt` → "Fit: Regular Fit..."

## Wachstum & Conversion — Komponenten

### Trust Strip (`app/components/TrustStrip.tsx`)
Wiederverwendbare horizontale Vertrauensleiste. Props: `dark?: boolean` (Standard: false).
- Dark: `bg-[#0f0e0c]` — eingesetzt direkt nach dem Hero auf der Startseite
- Light: `bg-paper2` — eingesetzt oben auf der Shop-Seite
- Eingebunden in: `app/page.tsx` (nach Hero), `app/components/ShopPage.tsx` (nach Hero-Strip)

### Newsletter Popup (`app/components/NewsletterPopup.tsx`)
- Zeigt nach 10 s (Desktop) / 15 s (Mobile < 640 px) ODER nach 40 % Scrolltiefe
- Nur 1× pro Session (sessionStorage-Key `nl_popup_shown`)
- Dark modal, CTA: "15 % sichern", POST an /api/newsletter
- Eingebunden in `app/layout.tsx` (global)

### Cart Cross-Sell (`app/components/CartCrossSell.tsx`)
- Zeigt 2-3 populäre Produkte, die noch nicht im Warenkorb sind
- Fetcht /api/products?orderby=popularity&per_page=8, filtert Cart-Slugs raus
- Eingebunden in `app/cart/page.tsx` im Order-Summary Panel

### Bundle Builder (`app/bundle/page.tsx` + `app/bundle/BundleBuilder.tsx`)
- URL: /bundle
- Kund:innen wählen 2–3 Produkte frei aus (max. 3)
- 2 Pieces → 10 % Rabatt · 3 Pieces → 15 % Rabatt
- Rabatt wird auf den Preis angewendet beim Hinzufügen zum Warenkorb
- Sticky Bottom-Bar zeigt Auswahl + Rabatt + "Bundle in den Warenkorb"
- Im Footer (Service-Spalte) verlinkt

### Warenkorb-Abbrecher (`app/api/cart/abandon/route.ts`)

Erfasst Kunden die den Checkout verlassen haben, bevor sie gekauft haben.

**Ablauf:**
1. User gibt Email im Checkout ein → `onBlur` feuert `POST /api/cart/abandon` (1× pro Session via `abandonSent` ref)
2. API speichert Cart-Snapshot in Supabase `abandoned_carts`, fügt Kontakt zur Brevo-Liste #12 hinzu, sendet sofort interne Benachrichtigung an `info@blazedoutfitters.com`
3. Brevo Automation (Liste #12 → 60 Min warten → Recovery-Email an Kunden)
4. Bei Kauf: Stripe Webhook setzt `recovered=true` in Supabase + entfernt Kontakt aus Brevo-Liste #12

**Dateien:**
- `app/checkout/page.tsx` — `onBlur` auf Email-Feld (Zeile ~269)
- `app/api/cart/abandon/route.ts` — Supabase upsert + Brevo-Liste + interne Email
- `app/api/webhooks/stripe/route.ts` — `markCartRecovered()` + `removeFromBrevoAbandonedList()`
- `supabase/migrations/abandoned_carts.sql` — Tabellen-Migration (muss manuell im Supabase SQL Editor ausgeführt werden)
- `docs/brevo-abandoned-cart-template.html` — HTML-Template für die Kunden Recovery-Email

**ENV-Variablen:**
- `BREVO_API_KEY` — bereits gesetzt
- `BREVO_ABANDONED_CART_LIST_ID` — optional, Standard: `12`

**Brevo Setup (einmalig, bereits eingerichtet):**
- Liste #12: "Warenkorbabbrecher"
- Automation: Liste #12 Trigger → 60 Min warten → Email senden (Template "Noch da? Dein Warenkorb wartet")

**Testen:**
1. blazedoutfitters.com/checkout aufrufen
2. Beliebiges Produkt im Warenkorb haben
3. Email-Feld ausfüllen und das Feld verlassen (Tab oder Klick woanders)
4. → `info@blazedoutfitters.com` bekommt sofort eine interne Benachrichtigung mit Warenkorb-Inhalt
5. → Nach 60 Min kommt Recovery-Email an die eingegebene Adresse (Delay für Test kurzfristig auf 1 Min in Brevo stellen)
6. Kauf abschließen → kein Email mehr (Kontakt aus Liste #12 entfernt)

### Event Landing Pages (`app/lp/[event]/page.tsx`)

Isolierte Landing Pages für Events — nav/footer ausgeblendet via `app/lp/layout.tsx`.

**Konfiguration:** `lib/events.ts` — Array mit `slug`, `name`, `headline`, `subline`, `code`, `discount`, `shopUrl`, `instagramHandle`, `active`

**Aktive Events:**
- `/lp/canlife-friends` — Code: BLAZED420, 15 %
- `/lp/mary-jane-2026` — Code: MARYJANE15, 15 %

**Neues Event hinzufügen:** Eintrag in `lib/events.ts` → `active: true` → Hero-Foto nach `/public/images/lp-hero.jpg`

**Design:** Anton + DM Sans, dark `#0a0a0a`, grüner Akzent `#2d7a3a`, gestapelte Headline-Wörter, Copy-to-Clipboard Code-Box

### Mary Jane Berlin 2026 Homepage (`app/components/MaryJaneHome.tsx`)

Temporäre Event-Homepage, automatisch aktiv vom **8.–14. Juni 2026 (CEST)**.

**Steuerung:**
- Automatisch via Datum (Server-seitig, `export const dynamic = "force-dynamic"` in `app/page.tsx`)
- Manuell via ENV: `HOMEPAGE_MODE=mary-jane` (erzwingen) · `HOMEPAGE_MODE=normal` (deaktivieren)

**Design:** dark `#06060a`, Akzent `#c8f030` (lime), Syne-Font, gestapelte "MARY / JANE / BERLIN / 2026" Headline, Event-Info, Collections-Grid, Featured Products, Newsletter

### Event Tracking Redirect (`next.config.ts`)

`/event` → `/?utm_source=flyer&utm_medium=print&utm_campaign=${EVENT_CAMPAIGN}`

QR-Code auf Flyern zeigt immer `blazedoutfitters.com/event`. Vor jedem Event `EVENT_CAMPAIGN` in Vercel ENV ändern + Redeploy (< 1 Min). Kein neuer QR-Code nötig.


GA4 Event-Helpers — sicher aufrufbar auch ohne gtag (kein Fehler wenn nicht geladen).
Exportierte Funktionen:
- `trackViewItem(product)` — gefeuert in ProductDetail beim Mount
- `trackAddToCart(item)` — gefeuert in ProductDetail nach addToCart
- `trackBeginCheckout(total)` — gefeuert in cart/page.tsx beim Klick auf "Zur Kasse"
- `trackNewsletterSignup()` — gefeuert in NewsletterForm + NewsletterPopup nach Erfolg
- `trackSearch(term)` — bereit für Suchintegration

## Shop-Seite — Produktkarten

ShopCard (ShopPage.tsx) verwendet:
- `aspect-square` Image mit `clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, ...)` (abgeschnittene Ecke)
- Grüner `drop-shadow` bei Hover: `group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]`
- Shipping-Banner nach dem 8. Produkt: "Kostenloser Versand in Deutschland · Lieferzeit: 4–7 Werktage"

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
