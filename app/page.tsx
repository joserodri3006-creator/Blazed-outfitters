import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "./components/NewsletterForm";
import LookbookGrid from "./components/LookbookGrid";
import TrustStrip from "./components/TrustStrip";
import MaryJaneHome from "./components/MaryJaneHome";
import { COLLECTIONS } from "@/lib/collections";
import { getProductsFiltered, getProductBySlug, getProductsBySlugs } from "@/lib/woocommerce";
import type { WooProduct, WooProductDetail } from "@/lib/woocommerce";
import shopConfig from "@/shop.config";

// Product data must be read at request time. The batch query below reduces
// Supabase load without allowing a build to freeze an empty homepage.
export const dynamic = "force-dynamic";

// June 8 00:00 CEST → June 15 00:00 CEST (UTC+2)
function isMaryJaneActive(): boolean {
  const mode = process.env.HOMEPAGE_MODE;
  if (mode === "mary-jane") return true;
  if (mode === "normal") return false;
  const now = Date.now();
  const start = Date.UTC(2026, 5, 7, 22, 0, 0);  // 2026-06-08T00:00+02:00
  const end   = Date.UTC(2026, 5, 14, 22, 0, 0); // 2026-06-15T00:00+02:00
  return now >= start && now < end;
}

// The Blazed Week: 23.11. 00:00 CET -> 30.11. 00:00 CET (UTC+1)
const BLACK_WEEK_START = Date.UTC(2026, 10, 22, 23, 0, 0);
const BLACK_WEEK_END   = Date.UTC(2026, 10, 29, 23, 0, 0);
const BLACK_WEEK_TAG   = "blackweek26";

const BLACK_WEEK_DAYS = [
  { name: "The Invitation",     cta: "Heute entdecken →",       story: "Die Tür geht auf. Early Access auf ausgewählte Winter-Core-Pieces. Blazed lädt in die Woche ein, nicht in einen beliebigen Sale." },
  { name: "Choose Your Signal", cta: "Dein Duo bauen →",        story: "Ein Teil zeigt deinen Style. Zwei Teile erzählen die ganze Geschichte." },
  { name: "Accessories Day",    cta: "Accessories sichern →",  story: "Small pieces. Big vibes. Die Details, die deinen Blazed Look komplett machen." },
  { name: "The Layer Up Drop",  cta: "Full Set sichern →",      story: "Ein Signal. Ein kompletter Fit. Der JUST BLAZED Look für 24 Stunden." },
  { name: "The Main Drop",      cta: "Main Drop öffnen →",      story: "Black Friday, aber mit Auswahl: die Pieces, die Blazed definieren." },
  { name: "Duo Deals Back by Demand", cta: "Duo Deals öffnen →", story: "Ihr habt gefragt. Die meistgefragte Aktion der Woche ist zurück." },
  { name: "The Finale",         cta: "Letztes Signal sichern →", story: "Eine Woche. Sieben Signale. Danach geht die Tür wieder zu." },
];

function getBlackWeekDay(): number | null {
  const now = Date.now();
  if (now < BLACK_WEEK_START || now >= BLACK_WEEK_END) return null;
  return Math.min(6, Math.floor((now - BLACK_WEEK_START) / 86_400_000));
}

function blackWeekLabel(p: WooProduct): string {
  const slugs = p.tags.map((t) => t.slug).join(" ");
  if (/hoodie/i.test(slugs)) return "Hoodie";
  if (/pullover|sweatshirt/i.test(slugs)) return "Pullover";
  if (/t-shirt|shirt/i.test(slugs)) return "T-Shirt";
  return "Winter Essential";
}

// To manually curate the "Start Here" section, add product slugs here.
// Leave empty to automatically show the 4 most popular products.
const FEATURED_SLUGS: string[] = [];

const DUO_PREVIEWS = [
  { label: "T-Shirt Duo", price: "39,90 €", note: "2 T-Shirts deiner Wahl", slug: "unisex-t-shirt-good-vibes-weiss", image: "/api/sb-image?path=blazed_outfitters%2Ft-shirt-good-vibes-wei-0-1789124385093.jpg" },
  { label: "Pullover Duo", price: "89,90 €", note: "2 Pullover deiner Wahl", slug: "just-blazed-signature-crewneck", image: "/api/sb-image?path=blazed_outfitters%2F36d11c03-d4dd-445f-af17-824f194e62a0%2FJust_Blaze_front_mit_Model.jpg" },
  { label: "Hoodie Duo", price: "99,90 €", note: "2 Hoodies deiner Wahl", slug: "just-blazed-essential-zip-hoodie", image: "/api/sb-image?path=blazed_outfitters%2F1f44d7f5-070f-4282-b14f-614d76503ec4%2FMarine_blue_Zip_hoodie_mit_Mode.jpg" },
] as const;
const ACCESSORY_PREVIEWS = [
  { label: "Boxer", price: "14,50 €", note: "17,50 € → 14,50 €", slug: "blazed-boxer-red-accent" },
  { label: "Beanies", price: "17,50 €", note: "25,00 € → 17,50 €", slug: "blazed-420-beanie-weiss" },
  { label: "Tassen", price: "17,00 €", note: "20,00 € → 17,00 €", slug: "tasse-blazed-outfitters-original" },
  { label: "Fischerhüte", price: "29,75 €", note: "35,00 € → 29,75 €", slug: "old-school-fischerhut-blazed-outfitters-white" },
] as const;
const BLACK_WEEK_MAIN_DROP_SLUGS = [
  "blazed-christmas-cannabis-hoodie", "blazed-christmas-santa-hoodie", "unisex-t-shirt-good-vibes-weiss", "unisex-bio-baumwoll-t-shirt", "t-shirt-just-keep-moving", "t-shirt-lets-grow-together", "t-shirt-inhale-the-good-stuff", "t-shirt-420-its-a-lifestyle", "t-shirt-blazed-outfitters-gold-leaf", "t-shirt-blazed-outfitters-urban", "t-shirt-blazed-flame-leaf", "t-shirt-blazed-vibes", "just-blazed-essential-zip-hoodie", "just-blazed-signature-crewneck", "just-blazed-jogginghose", "blazed-420-boxer-schwarz", "blazed-boxer-red-accent", "blazed-outfitters-block-logo-beanie-olivgruen", "blazed-outfitters-block-logo-beanie-schwarz", "blazed-420-beanie-weiss", "just-blazed-beanie-olivgruen", "blazed-outfitters-beanie-weiss",
] as const;
const { seo } = shopConfig;

export const metadata: Metadata = {
  title: { absolute: `${shopConfig.name} – Cannabis Culture Streetwear aus Frankfurt` },
  description: "Premium Streetwear für Cannabis-Kultur. Hoodies, T-Shirts & Accessoires – nachhaltig, stylisch, mit Haltung. Kostenloser Versand in DE.",
  alternates: { canonical: seo.baseUrl },
};

const BADGE_STYLES: Record<string, string> = {
  Newest:  "bg-sage text-paper",
  Limited: "bg-[#B8A040] text-ink",
  Collab:  "bg-paper/10 text-paper border border-paper/20",
  Droplane:"bg-paper text-ink",
};

export default async function Home() {
  if (isMaryJaneActive()) return <MaryJaneHome />;

  const blackWeekDay = getBlackWeekDay();
  const blackWeekActive = blackWeekDay !== null;
  const dayInfo = BLACK_WEEK_DAYS[blackWeekDay ?? 0];
  const accessoryProductsPromise = blackWeekDay === 2
    ? Promise.all(ACCESSORY_PREVIEWS.map(async (preview) => await getProductBySlug(preview.slug).catch(() => null)))
        .then((products) => products.filter((p): p is WooProductDetail => p !== null))
    : Promise.resolve([] as WooProductDetail[]);
  const mainDropPromise = blackWeekDay === 4
    ? getProductsBySlugs([...BLACK_WEEK_MAIN_DROP_SLUGS])
    : Promise.resolve([] as WooProduct[]);
  const featuredProductsPromise = FEATURED_SLUGS.length > 0
    ? Promise.all(
        FEATURED_SLUGS.map((slug) => getProductBySlug(slug).catch(() => null))
      ).then((results) => results.filter((p): p is WooProductDetail => p !== null))
    : getProductsFiltered({
        per_page: 8,
        orderby: "popularity",
        order: "desc",
      }).then(({ products: hotProducts }) => hotProducts.slice(0, 4)).catch(() => [] as WooProduct[]);
  const duoPreviewPromise = blackWeekDay === 1 || blackWeekDay === 5
    ? Promise.all(
        DUO_PREVIEWS.map(async (duo) => ({ ...duo, product: await getProductBySlug(duo.slug).catch(() => null) }))
      )
    : Promise.resolve([]);
  const dayFourSetPromise = blackWeekDay === 3
    ? getProductBySlug("just-blazed-set-hoodie-jogginghose").catch(() => null)
    : Promise.resolve(null);

  const [featuredProducts, duoPreviews, accessoryProducts, dayFourSet, mainDropProducts] = await Promise.all([
    featuredProductsPromise,
    duoPreviewPromise,
    accessoryProductsPromise,
    dayFourSetPromise,
    mainDropPromise,
  ]);
  const [hero, ...rest] = COLLECTIONS;
  const [col2, col3, col4, col5, col6] = rest;

  return (
    <main className="flex-1 bg-ink">

      {/* ── BLACK WEEK BANNER ─────────────────────────────────────────────── */}
      {blackWeekActive && (
        <Link
          href={blackWeekDay === 6 ? "/shop" : blackWeekDay === 2 ? "/shop?search=accessoires" : blackWeekDay === 4 ? "/shop?tag=blackweek26" : (blackWeekDay === 1 || blackWeekDay === 5) ? "/tee-duo" : "/tee-duo"}
          className="block bg-[#0a0a0f] border-b border-[#c8f030]/20 hover:border-[#c8f030]/50 transition-colors group"
        >
          <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
              <span className="font-body text-[9px] tracking-[0.35em] uppercase text-[#c8f030]">The Blazed Week · Day {String((blackWeekDay ?? 0) + 1).padStart(2, "0")}</span>
              <span className="hidden sm:block w-px h-3 bg-[#c8f030]/20" />
              <span className="font-body text-xs text-[#f0f0e8]/80">{dayInfo.name} · {blackWeekDay === 6 ? "15 % für dich · 5 % für den Wald" : blackWeekDay === 2 ? "Accessories nur heute" : (blackWeekDay === 1 || blackWeekDay === 5) ? "Duo Deals nur heute" : blackWeekDay === 4 ? "25 % auf ausgewählte Pieces" : "Drop nur heute"}</span>
            </div>
            <span className="font-body text-[9px] tracking-[0.25em] uppercase text-[#c8f030] group-hover:underline underline-offset-2 whitespace-nowrap">{blackWeekDay === 6 ? "Finale entdecken →" : blackWeekDay === 2 ? "Accessories sichern →" : (blackWeekDay === 1 || blackWeekDay === 5) ? "Duo Deals öffnen →" : blackWeekDay === 4 ? "Main Drop öffnen →" : "Heute entdecken →"}</span>
          </div>
        </Link>
      )}

      {/* ── CHRISTMAS GIFT GUIDE BANNER ──────────────────────────────────── */}
      <Link href="/weihnachtsgeschenke" className="group block border-b border-[#d6e85d]/20 bg-[#173a2b] text-[#f5efe5] transition-colors hover:bg-[#24523c]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-4 sm:flex-row">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="text-[#d6e85d]" aria-hidden="true">✦</span>
            <span className="font-body text-[10px] font-bold uppercase tracking-[.28em] text-[#d6e85d]">Christmas Gift Guide</span>
            <span className="hidden text-sm text-[#f5efe5]/70 sm:inline">Geschenke nach Budget, Gutscheine und echte Blazed Pieces</span>
          </div>
          <span className="font-body text-[10px] font-bold uppercase tracking-[.22em] text-[#d6e85d] group-hover:underline">Geschenke entdecken →</span>
        </div>
      </Link>

      {/* ── 01 HERO ──────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-ink">
        <Image
          src="/photos/hero.jpg"
          alt="Blazed Outfitters Spring 2026"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/50 via-transparent to-transparent" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 py-32">
          <p
            className="text-[10px] tracking-[0.5em] uppercase text-paper/40 mb-8"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Frankfurt · Spring 2026
          </p>
          <h1
            className="text-[clamp(4rem,13vw,11rem)] leading-[0.85] font-extrabold text-paper mb-8 max-w-3xl"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Wear
            <br />
            your
            <br />
            <span className="text-sage">Mind.</span>
          </h1>
          <p className="font-body text-base md:text-lg text-paper/55 mb-12 max-w-xs">
            Cannabis Culture Streetwear.
            <br />
            Frankfurt.
          </p>
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center h-14 px-12 bg-paper text-ink font-body text-xs tracking-[0.3em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Shop the Drop
            </Link>
            <Link
              href="/kollektionen"
              className="inline-flex items-center justify-center h-14 px-12 border border-paper/30 text-paper font-body text-xs tracking-[0.3em] uppercase hover:border-paper transition-colors"
            >
              Kollektionen →
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="font-body text-[9px] tracking-[0.3em] uppercase text-paper/25">Scroll</span>
          <div className="w-px h-10 bg-paper/20" aria-hidden="true" />
        </div>
      </section>

      {/* ── BLACK WEEK OFFERS ─────────────────────────────────────────────── */}
      {blackWeekActive && (blackWeekDay === 1 || blackWeekDay === 5) && duoPreviews.length > 0 && (
        <section className="relative overflow-hidden bg-[#10120d] py-16 px-6 md:py-24">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#c8f030]/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
              <div className="max-w-3xl">
                <p className="text-[10px] tracking-[0.5em] uppercase text-[#c8f030] mb-4" style={{ fontFamily: "var(--font-col-body)" }}>The Blazed Week · Day {blackWeekDay === 5 ? "06" : "02"}</p>
                <h2 className="text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.9] text-paper" style={{ fontFamily: "var(--font-col-heading)" }}>{blackWeekDay === 5 ? <>You asked.<br /><span className="text-[#c8f030]">We brought it back.</span></> : <>Choose your<br /><span className="text-[#c8f030]">Signal.</span></>}</h2>
                <p className="font-body text-sm md:text-base text-paper/60 mt-6 max-w-2xl leading-relaxed">{blackWeekDay === 5 ? "Die meistgefragte Aktion der Woche ist zurück. Wähle zwei Pieces aus deiner Kategorie und baue deinen eigenen Blazed Look." : "Ein Piece zeigt deinen Style. Zwei Pieces erzählen deine Geschichte. Heute wählst du deinen eigenen Blazed Mix."}</p>
              </div>
              <Link href="/tee-duo" className="inline-flex items-center justify-center h-12 px-8 bg-[#c8f030] text-ink font-body text-[10px] tracking-[0.3em] uppercase hover:bg-paper transition-colors whitespace-nowrap">{blackWeekDay === 5 ? "Duo Deals öffnen →" : "Duo sichern →"}</Link>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {duoPreviews.map((deal) => (
                <Link key={deal.label} href="/tee-duo" className="group overflow-hidden border border-[#c8f030]/20 bg-paper2 transition-colors hover:border-[#c8f030]/80">
                  <div className="relative aspect-[1.15] overflow-hidden bg-white">
                    {deal.product?.images?.[0]?.src || deal.image ? (
                      <Image src={deal.product?.images?.[0]?.src || deal.image} alt={deal.product?.images?.[0]?.alt || deal.label} fill unoptimized sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : <div className="absolute inset-0 bg-paper3" />}
                    <span className="absolute left-4 top-4 bg-[#c8f030] px-3 py-1 font-body text-[9px] uppercase tracking-[0.25em] text-ink">Duo Deal</span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-end justify-between gap-3">
                      <div><h3 className="font-heading text-2xl leading-tight text-ink group-hover:text-sage">{deal.label}</h3><p className="mt-2 font-body text-xs text-ink3">{deal.note}</p></div>
                      <span className="shrink-0 font-heading text-2xl text-sage">{deal.price}</span>
                    </div>
                    <span className="mt-5 inline-flex font-body text-[10px] uppercase tracking-[0.25em] text-ink3 group-hover:text-ink">Duo bauen →</span>
                  </div>
                </Link>
              ))}
            </div>
            <p className="mt-6 text-center font-body text-[10px] tracking-[0.25em] uppercase text-paper/45">Nur heute · 24 Stunden · Tag {blackWeekDay === 5 ? "6" : "2"} von 7</p>
          </div>
        </section>
      )}

      {blackWeekActive && blackWeekDay === 2 && accessoryProducts.length > 0 && (
        <section className="relative overflow-hidden bg-[#10120d] py-16 px-6 md:py-24">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#c8f030]/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
              <div className="max-w-3xl">
                <p className="text-[10px] tracking-[0.5em] uppercase text-[#c8f030] mb-4" style={{ fontFamily: "var(--font-col-body)" }}>The Blazed Week · Day 03</p>
                <h2 className="text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.9] text-paper" style={{ fontFamily: "var(--font-col-heading)" }}>Small pieces.<br /><span className="text-[#c8f030]">Big vibes.</span></h2>
                <p className="font-body text-sm md:text-base text-paper/60 mt-6 max-w-2xl leading-relaxed">Heute wird es etwas kleiner, zumindest beim Preis. Accessories, die deinen Style komplett machen oder sich perfekt verschenken lassen.</p>
              </div>
              <Link href="/shop?search=accessoires" className="inline-flex items-center justify-center h-12 px-8 bg-[#c8f030] text-ink font-body text-[10px] tracking-[0.3em] uppercase hover:bg-paper transition-colors whitespace-nowrap">Accessories sichern →</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ACCESSORY_PREVIEWS.map((group) => {
                const product = accessoryProducts.find((p) => p.slug === group.slug);
                if (!product) return null;
                return <Link key={group.label} href={`/shop/${product.slug}`} className="group overflow-hidden border border-[#c8f030]/20 bg-paper2 transition-colors hover:border-[#c8f030]/80">
                  <div className="relative aspect-square overflow-hidden bg-white"><Image src={product.images[0].src} alt={product.images[0].alt || product.name} fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-4 top-4 bg-[#c8f030] px-3 py-1 font-body text-[9px] uppercase tracking-[0.25em] text-ink">Day 03</span></div>
                  <div className="p-5"><h3 className="font-heading text-2xl leading-tight text-ink group-hover:text-sage">{group.label}</h3><p className="mt-2 font-body text-xs text-ink3">{group.note}</p><span className="mt-5 inline-flex font-body text-[10px] uppercase tracking-[0.25em] text-ink3 group-hover:text-ink">Entdecken →</span></div>
                </Link>;
              })}
            </div>
            <p className="mt-6 text-center font-body text-[10px] tracking-[0.25em] uppercase text-paper/45">Nur heute · 24 Stunden · Tag 3 von 7</p>
          </div>
        </section>
      )}

      {blackWeekActive && blackWeekDay === 3 && dayFourSet && (
        <section className="relative overflow-hidden bg-[#10120d] py-16 px-6 md:py-24">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#c8f030]/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div className="relative aspect-[1.15] overflow-hidden bg-white"><Image src={dayFourSet.images[0]?.src ?? "/images/og-image.jpg"} alt={dayFourSet.images[0]?.alt || "JUST BLAZED Set"} fill unoptimized sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" /><span className="absolute left-5 top-5 bg-[#c8f030] px-3 py-1 font-body text-[9px] uppercase tracking-[0.25em] text-ink">Day 04 · 24 Hours</span></div>
              <div>
                <p className="text-[10px] tracking-[0.5em] uppercase text-[#c8f030] mb-4" style={{ fontFamily: "var(--font-col-body)" }}>The Blazed Week · Day 04</p>
                <h2 className="text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.9] text-paper" style={{ fontFamily: "var(--font-col-heading)" }}>The Layer<br /><span className="text-[#c8f030]">Up Drop.</span></h2>
                <p className="font-body text-sm md:text-base text-paper/60 mt-6 leading-relaxed">Ein Signal. Ein kompletter Fit. Das JUST BLAZED Set mit Hoodie und Jogginghose für 24 Stunden zum Special Price.</p>
                <div className="mt-7 flex items-baseline gap-4"><span className="font-heading text-4xl text-[#c8f030]">84,90 €</span><span className="font-body text-sm text-paper/45 line-through">95,00 €</span></div>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href={`/shop/${dayFourSet.slug}`} className="inline-flex items-center justify-center h-12 px-8 bg-[#c8f030] text-ink font-body text-[10px] tracking-[0.3em] uppercase hover:bg-paper transition-colors">Full Set sichern →</Link><Link href="/gutschein" className="inline-flex items-center justify-center h-12 px-8 border border-paper/25 text-paper font-body text-[10px] tracking-[0.3em] uppercase hover:border-paper transition-colors">Gutschein verschenken</Link></div>
                <p className="mt-6 font-body text-[10px] tracking-[0.25em] uppercase text-paper/45">Nur am 26.11. · 24 Stunden · Tag 4 von 7</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {blackWeekActive && blackWeekDay === 4 && mainDropProducts.length > 0 && (
        <section className="relative overflow-hidden bg-[#10120d] py-16 px-6 md:py-24">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#c8f030]/10 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
              <div className="max-w-3xl">
                <p className="text-[10px] tracking-[0.5em] uppercase text-[#c8f030] mb-4" style={{ fontFamily: "var(--font-col-body)" }}>The Blazed Week · Day 05</p>
                <h2 className="text-[clamp(2.5rem,7vw,6rem)] font-extrabold leading-[0.9] text-paper" style={{ fontFamily: "var(--font-col-heading)" }}>The Main<br /><span className="text-[#c8f030]">Drop.</span></h2>
                <p className="font-body text-sm md:text-base text-paper/60 mt-6 max-w-2xl leading-relaxed">Black Friday, aber mit Auswahl. Heute bekommst du 25 % auf ausgewählte Pieces, die Blazed definieren.</p>
              </div>
              <Link href="/shop?tag=blackweek26" className="inline-flex items-center justify-center h-12 px-8 bg-[#c8f030] text-ink font-body text-[10px] tracking-[0.3em] uppercase hover:bg-paper transition-colors whitespace-nowrap">Main Drop öffnen →</Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {mainDropProducts.map((product) => <Link key={product.slug} href={`/shop/${product.slug}`} className="group overflow-hidden border border-[#c8f030]/20 bg-paper2 transition-colors hover:border-[#c8f030]/80">
                <div className="relative aspect-square overflow-hidden bg-white"><Image src={product.images[0]?.src ?? "/images/og-image.jpg"} alt={product.images[0]?.alt || product.name} fill unoptimized sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" /><span className="absolute left-4 top-4 bg-[#c8f030] px-3 py-1 font-body text-[9px] uppercase tracking-[0.25em] text-ink">25 % heute</span></div>
                <div className="p-5"><h3 className="font-heading text-xl leading-tight text-ink group-hover:text-sage">{product.name}</h3><div className="mt-3 flex items-baseline gap-2"><span className="font-heading text-2xl text-sage">{Number(product.price).toFixed(2).replace(".", ",")} €</span><span className="font-body text-xs text-ink3 line-through">{Number(product.regular_price).toFixed(2).replace(".", ",")} €</span></div><span className="mt-5 inline-flex font-body text-[10px] uppercase tracking-[0.25em] text-ink3 group-hover:text-ink">Produkt ansehen →</span></div>
              </Link>)}
            </div>
            <p className="mt-6 text-center font-body text-[10px] tracking-[0.25em] uppercase text-paper/45">Nur heute · 25 % · Tag 5 von 7</p>
          </div>
        </section>
      )}

      {blackWeekActive && blackWeekDay === 6 && (
        <section className="relative overflow-hidden bg-[#10120d] px-6 py-16 md:py-24">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#c8f030]/10 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-[#2d7a3a]/30 blur-3xl" aria-hidden="true" />
          <div className="relative z-10 mx-auto max-w-7xl">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div className="max-w-3xl">
                <p className="mb-4 font-body text-[10px] uppercase tracking-[0.5em] text-[#c8f030]" style={{ fontFamily: "var(--font-col-body)" }}>The Blazed Week · Day 07</p>
                <h2 className="text-[clamp(2.8rem,8vw,7rem)] font-extrabold leading-[0.88] text-paper" style={{ fontFamily: "var(--font-col-heading)" }}>The<br /><span className="text-[#c8f030]">Finale.</span></h2>
                <p className="mt-7 max-w-2xl font-body text-sm leading-7 text-paper/65 md:text-base">
                  Sieben Tage Blazed Week gehen heute zu Ende. Zum Abschluss möchten wir nicht einfach nur einen weiteren Rabatt raushauen, sondern etwas zurückgeben.
                </p>
                <p className="mt-5 max-w-2xl font-body text-sm leading-7 text-paper/65 md:text-base">
                  Heute bekommst du <strong className="text-[#c8f030]">15 % Rabatt</strong> auf deine Bestellung. Zusätzlich investieren wir <strong className="text-[#c8f030]">5 % des Bestellwerts</strong> in Baumpflanzungen über PLANT-MY-TREE®.
                </p>
                <p className="mt-5 font-body text-[10px] uppercase tracking-[0.25em] text-paper/45">Nur heute · 29. November · Tag 7 von 7</p>
              </div>
              <div className="border border-[#c8f030]/25 bg-[#182219]/80 p-7 md:p-9">
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                  <div>
                    <p className="font-heading text-5xl text-[#c8f030]">15 %</p>
                    <p className="mt-2 font-body text-[10px] uppercase tracking-[0.25em] text-paper/55">für dich</p>
                  </div>
                  <div className="border-t border-paper/10 pt-5 sm:border-l sm:border-t-0 sm:pl-5 lg:border-l-0 lg:border-t lg:pl-0">
                    <p className="font-heading text-5xl text-paper">5 %</p>
                    <p className="mt-2 font-body text-[10px] uppercase tracking-[0.25em] text-paper/55">für den Wald</p>
                  </div>
                </div>
                <Link href="/shop" className="mt-8 inline-flex h-12 w-full items-center justify-center bg-[#c8f030] px-8 font-body text-[10px] uppercase tracking-[0.3em] text-ink transition-colors hover:bg-paper">Finale sichern →</Link>
              </div>
            </div>
            <p className="mt-10 text-center font-body text-xs italic tracking-wide text-paper/45">So endet die Blazed Week mit neuen Pieces für euch und neuen Bäumen für morgen.</p>
          </div>
        </section>
      )}

      <TrustStrip dark />

      {/* ── 01.5 WARUM BLAZED OUTFITTERS? ───────────────────────────────────── */}
      <section className="bg-paper py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <p
            className="text-center text-[10px] tracking-[0.5em] uppercase text-ink/30 mb-12"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Warum Blazed Outfitters?
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-0.5">
            {[
              {
                icon: <span className="text-lg text-sage">◈</span>,
                title: "Streetwear mit Haltung",
                body: "Cannabis Culture, modern interpretiert – ohne Klischees und ohne laute Provokation.",
              },
              {
                icon: <span className="text-lg text-sage">◎</span>,
                title: "Nachhaltige Materialien",
                body: "Ausgewählte Produkte aus Bio-Baumwolle und recycelten Materialien.",
              },
              {
                icon: <span className="text-lg text-sage">▲</span>,
                title: "Aus Frankfurt",
                body: "Eine unabhängige Brand mit echter Verbindung zu Szene, Community und Eventkultur.",
              },
              {
                icon: <span className="text-lg text-sage">✦</span>,
                title: "Limitierte Drops & Collabs",
                body: "Keine Massenware. Designs mit Story, Identität und Sammlerwert.",
              },
              {
                icon: <span className="text-lg text-sage">✓</span>,
                title: "Sicherer Einkauf",
                body: "30 Tage Rückgabe, sichere Zahlung und Versand in ganz Deutschland.",
              },
            ].map((usp) => (
              <div key={usp.title} className="bg-paper2 px-6 py-8 flex flex-col gap-3">
                {usp.icon}
                <p className="font-body text-[10px] tracking-[0.2em] uppercase text-ink">
                  {usp.title}
                </p>
                <p className="font-body text-sm text-ink/50 leading-relaxed">
                  {usp.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 02 SHOP BY KOLLEKTION ─────────────────────────────────────────── */}
      <section className="bg-ink pt-3 pb-3 px-3">
        <div className="max-w-7xl mx-auto">

          {/* Label */}
          <div className="flex items-end justify-between py-8 px-1">
            <p
              className="text-[10px] tracking-[0.5em] uppercase text-paper/30"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Shop by Kollektion
            </p>
            <Link
              href="/kollektionen"
              className="font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors"
            >
              Alle →
            </Link>
          </div>

          {/* Row 1: REDEFINED. full width */}
          <Link
            href={`/kollektionen/${hero.slug}`}
            className="group relative block w-full overflow-hidden mb-3"
            style={{ aspectRatio: "16/7" }}
          >
            <Image
              src={hero.photo}
              alt={hero.name}
              fill
              sizes="100vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/30 to-transparent" />
            {hero.badge && (
              <span
                className={`absolute top-5 left-5 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[hero.badge] ?? ""}`}
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {hero.badge}
              </span>
            )}
            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
              <h2
                className="text-[clamp(3rem,8vw,7rem)] font-extrabold text-paper leading-none mb-3"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                {hero.name}
              </h2>
              <p
                className="text-paper/50 text-sm italic mb-6"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                {hero.tagline}
              </p>
              <span
                className="inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase text-paper border-b border-paper/40 pb-1 w-fit group-hover:border-paper transition-colors"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Entdecken →
              </span>
            </div>
          </Link>

          {/* Row 2: Timeless + Blazed Ritual */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            {[col2, col3].map((col) => (
              <Link
                key={col.slug}
                href={`/kollektionen/${col.slug}`}
                className="group relative block overflow-hidden"
                style={{ aspectRatio: "4/3" }}
              >
                <Image
                  src={col.photo}
                  alt={col.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                {col.badge && (
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ""}`}
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2
                    className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold text-paper leading-none mb-2"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {col.name}
                  </h2>
                  <p
                    className="text-paper/45 text-xs italic mb-4"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.tagline}
                  </p>
                  <span
                    className="text-[9px] tracking-[0.3em] uppercase text-paper/60 border-b border-paper/25 pb-0.5 w-fit group-hover:text-paper group-hover:border-paper transition-colors"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    Entdecken →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Row 3: Crank Work Tattoo + Community */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[col4, col5].map((col) => (
              <Link
                key={col.slug}
                href={col.externalUrl ?? `/kollektionen/${col.slug}`}
                {...(col.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group relative block overflow-hidden"
                style={{ aspectRatio: "4/3" }}
              >
                <Image
                  src={col.photo}
                  alt={col.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
                {col.badge && (
                  <span
                    className={`absolute top-4 left-4 px-3 py-1 text-[9px] tracking-[0.3em] uppercase font-bold ${BADGE_STYLES[col.badge] ?? ""}`}
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.badge}
                  </span>
                )}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h2
                    className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-extrabold text-paper leading-none mb-2"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {col.name}
                  </h2>
                  <p
                    className="text-paper/45 text-xs italic mb-4"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.tagline}
                  </p>
                  <span
                    className="text-[9px] tracking-[0.3em] uppercase text-paper/60 border-b border-paper/25 pb-0.5 w-fit group-hover:text-paper group-hover:border-paper transition-colors"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    {col.externalUrl ? "Auf Droplane →" : "Entdecken →"}
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Row 4: Jasis Drama — Creator Collab Spotlight */}
          {col6 && (
            <Link
              href={`/kollektionen/${col6.slug}`}
              className="group relative mt-3 flex flex-col sm:flex-row overflow-hidden bg-[#0f0d0a] border border-[#C4956A]/15 hover:border-[#C4956A]/40 transition-colors duration-300"
            >
              {/* Left: text */}
              <div className="flex flex-col justify-center p-8 md:p-10 sm:w-1/2">
                <div className="flex items-center gap-3 mb-6">
                  <span
                    className="px-2 py-0.5 text-[8px] tracking-[0.3em] uppercase font-bold border"
                    style={{
                      fontFamily: "var(--font-col-body)",
                      color: "#C4956A",
                      borderColor: "#C4956A50",
                      backgroundColor: "#C4956A10",
                    }}
                  >
                    {col6.badge}
                  </span>
                  <span
                    className="text-[9px] tracking-[0.25em] uppercase text-paper/30"
                    style={{ fontFamily: "var(--font-col-body)" }}
                  >
                    Feature Kollektion
                  </span>
                </div>
                <h2
                  className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold leading-none mb-3"
                  style={{ fontFamily: "var(--font-col-heading)", color: "#f5f0e8" }}
                >
                  JASIS
                  <span style={{ color: "#C4956A" }}>.</span>
                  <br className="sm:hidden" />
                  DRAMA
                </h2>
                <p
                  className="text-sm italic mb-6"
                  style={{ fontFamily: "var(--font-col-body)", color: "#C4956A90" }}
                >
                  {col6.tagline}
                </p>
                <p
                  className="text-sm text-paper/45 leading-relaxed mb-8 max-w-xs"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  {col6.teaser}
                </p>
                <span
                  className="text-[9px] tracking-[0.3em] uppercase border-b pb-0.5 w-fit transition-colors duration-200"
                  style={{
                    fontFamily: "var(--font-col-body)",
                    color: "#C4956A",
                    borderColor: "#C4956A40",
                  }}
                >
                  Entdecken →
                </span>
              </div>

              {/* Right: image */}
              <div className="relative sm:w-1/2" style={{ aspectRatio: "4/3" }}>
                <Image
                  src={col6.photo}
                  alt={col6.name}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#0f0d0a]/60 sm:to-transparent" />
              </div>
            </Link>
          )}

        </div>
      </section>

      {/* ── 03 PICK YOUR STYLE ────────────────────────────────────────────── */}
      <section className="bg-paper py-3 px-3">
        <div className="max-w-7xl mx-auto">
          <p
            className="text-[10px] tracking-[0.5em] uppercase text-ink/30 py-8 px-1"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Pick Your Style
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Hoodies */}
            <Link
              href="/shop?tag=hoodies"
              className="group relative block overflow-hidden"
              style={{ aspectRatio: "3/4" }}
            >
              <Image
                src="/photos/thumb1.jpg"
                alt="Blazed Outfitters Hoodies"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p
                  className="text-[9px] tracking-[0.4em] uppercase text-paper/40 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Kategorie 01
                </p>
                <h2
                  className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-3"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  Hoodies
                </h2>
                <p className="font-body text-sm text-paper/50 mb-6">
                  Dein Daily Essential.
                </p>
                <span
                  className="inline-flex items-center gap-2 h-11 px-8 border border-paper/25 text-paper font-body text-[10px] tracking-[0.3em] uppercase w-fit group-hover:bg-paper group-hover:text-ink transition-colors"
                >
                  Jetzt shoppen →
                </span>
              </div>
            </Link>

            {/* T-Shirts */}
            <Link
              href="/shop?tag=t-shirts"
              className="group relative block overflow-hidden"
              style={{ aspectRatio: "3/4" }}
            >
              <Image
                src="/photos/thumb2.jpg"
                alt="Blazed Outfitters T-Shirts"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-8">
                <p
                  className="text-[9px] tracking-[0.4em] uppercase text-paper/40 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Kategorie 02
                </p>
                <h2
                  className="text-[clamp(2.5rem,5vw,4rem)] font-extrabold text-paper leading-none mb-3"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  T-Shirts
                </h2>
                <p className="font-body text-sm text-paper/50 mb-6">
                  Clean & Statement.
                </p>
                <span
                  className="inline-flex items-center gap-2 h-11 px-8 border border-paper/25 text-paper font-body text-[10px] tracking-[0.3em] uppercase w-fit group-hover:bg-paper group-hover:text-ink transition-colors"
                >
                  Jetzt shoppen →
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 04 START HERE ────────────────────────────────────────────────── */}
      {featuredProducts.length > 0 && (
        <section className="bg-ink py-16 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end justify-between mb-4">
              <div>
                <p
                  className="text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-3"
                  style={{ fontFamily: "var(--font-col-body)" }}
                >
                  Bestseller
                </p>
                <h2
                  className="text-[clamp(2rem,5vw,4rem)] font-extrabold text-paper leading-none"
                  style={{ fontFamily: "var(--font-col-heading)" }}
                >
                  Start Here: Unsere stärksten Pieces
                </h2>
              </div>
              <Link
                href="/shop"
                className="hidden sm:inline-flex font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors"
              >
                Alle Produkte →
              </Link>
            </div>

            <p className="font-body text-sm text-paper/40 mb-10">
              Du bist neu bei Blazed? Starte mit unseren beliebtesten Pieces und limitierten Drops.
            </p>

            {/* 4-product grid — edit FEATURED_SLUGS above to manually curate */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredProducts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/shop/${p.slug}`}
                  className="group block"
                >
                  {/* Image */}
                  <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
                    <div
                      className="relative aspect-square bg-paper3 overflow-hidden"
                      style={{
                        clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
                      }}
                    >
                      {p.images[0]?.src ? (
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt || p.name}
                          fill
                          unoptimized
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-paper/20 text-4xl">–</div>
                      )}
                      {p.stock_status === "outofstock" && (
                        <div className="absolute inset-0 bg-ink/65 flex items-center justify-center">
                          <span className="font-body text-[10px] tracking-widest uppercase text-paper/55">Ausverkauft</span>
                        </div>
                      )}
                      <div
                        className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#c8f030] pointer-events-none"
                        style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
                      />
                    </div>
                  </div>
                  <p className="font-body text-[9px] tracking-[0.4em] uppercase text-paper/35 mb-1">
                    {p.categories[0]?.name ?? "Blazed Outfitters"}
                  </p>
                  <p
                    className="text-base text-paper leading-snug mb-1 group-hover:text-[#c8f030] transition-colors duration-200"
                    style={{ fontFamily: "var(--font-col-heading)" }}
                  >
                    {p.name}
                  </p>
                  <p className="font-body text-sm font-semibold text-[#c8f030]">
                    {p.price ? `€${p.price}` : "—"}
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center h-12 px-12 border border-paper/25 text-paper font-body text-xs tracking-[0.3em] uppercase hover:bg-paper hover:text-ink transition-colors"
              >
                Jetzt entdecken →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ── 05 BRAND STORY ───────────────────────────────────────────────── */}
      <section className="bg-ink">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2">
          {/* Image */}
          <div className="relative min-h-[60vh] md:min-h-[70vh]">
            <Image
              src="/photos/editorial.jpg"
              alt="Blazed Outfitters editorial portrait"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>

          {/* Copy — light panel */}
          <div className="flex flex-col justify-center px-10 py-16 md:py-24 lg:px-16 bg-paper">
            <p
              className="text-[9px] tracking-[0.5em] uppercase text-ink/30 mb-8"
              style={{ fontFamily: "var(--font-col-body)" }}
            >
              Wer wir sind
            </p>
            <h2
              className="text-[clamp(2.5rem,4vw,3.5rem)] font-extrabold text-ink leading-tight mb-8"
              style={{ fontFamily: "var(--font-col-heading)" }}
            >
              Style over
              <br />
              Stereotypes
            </h2>

            <p className="font-body text-sm text-ink/60 leading-relaxed mb-10 max-w-sm">
              Cannabis-Kultur tragbar machen — ohne Klischees, mit Haltung. Kleidung, die nichts erklärt und nichts entschuldigt.
            </p>

            <ul className="space-y-5 mb-12">
              {[
                { label: "Qualität", body: "Jedes Stück für die Straße gemacht, nicht für den Schrank." },
                { label: "Haltung", body: "Blazed ist eine Bewegung, kein Label." },
              ].map((v) => (
                <li key={v.label} className="flex gap-4">
                  <span className="w-px bg-sage shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-body text-[10px] tracking-widest uppercase text-ink/50 mb-1">{v.label}</p>
                    <p className="font-body text-sm text-ink/45 leading-relaxed">{v.body}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Link
              href="/story"
              className="self-start inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-[0.3em] uppercase hover:bg-sage hover:text-paper transition-colors"
            >
              Unsere Story →
            </Link>
          </div>
        </div>
      </section>

      {/* ── 06 LOOKBOOK ──────────────────────────────────────────────────── */}
      <section className="bg-ink py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <header className="flex items-end justify-between mb-10">
            <div>
              <p
                className="text-[10px] tracking-[0.5em] uppercase text-paper/30 mb-4"
                style={{ fontFamily: "var(--font-col-body)" }}
              >
                Lookbook — Spring 2026
              </p>
              <h2
                className="text-[clamp(2.5rem,6vw,5rem)] font-extrabold leading-none text-paper"
                style={{ fontFamily: "var(--font-col-heading)" }}
              >
                The Vibe.
              </h2>
            </div>
            <Link
              href="/lookbook"
              className="hidden sm:inline-flex font-body text-[10px] tracking-widest uppercase text-paper/40 hover:text-paper border-b border-paper/20 pb-0.5 transition-colors"
            >
              Alle ansehen →
            </Link>
          </header>
          <LookbookGrid />
        </div>
      </section>

      {/* ── 07 NEWSLETTER ────────────────────────────────────────────────── */}
      <section className="bg-ink py-24 px-6">
        <div className="max-w-xl mx-auto text-center">
          <p
            className="text-[9px] tracking-[0.5em] uppercase text-paper/30 mb-6"
            style={{ fontFamily: "var(--font-col-body)" }}
          >
            Inner Circle
          </p>
          <h2
            className="text-[clamp(2rem,5vw,3.5rem)] font-extrabold text-paper mb-4 leading-tight"
            style={{ fontFamily: "var(--font-col-heading)" }}
          >
            Sei dabei.
          </h2>
          <p className="font-body text-sm text-paper/50 mb-4">
            Drops. Deals. Kein Spam.
          </p>
          <span className="inline-block bg-[#c8f030] text-ink font-body text-[9px] tracking-widest uppercase px-3 py-1 mb-8">
            15 % auf deine erste Bestellung
          </span>
          <NewsletterForm />
          <p className="font-body text-[10px] text-paper/25 mt-5 tracking-wide">
            Jederzeit abmeldbar · DSGVO-konform
          </p>
        </div>
      </section>

    </main>
  );
}
