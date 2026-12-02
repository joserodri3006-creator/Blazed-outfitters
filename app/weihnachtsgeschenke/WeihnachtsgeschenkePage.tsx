"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { WooProduct } from "@/lib/woocommerce";

const SNOW = Array.from({ length: 44 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `${(index * 0.73) % 9}s`,
  duration: `${8 + ((index * 11) % 9)}s`,
  size: `${3 + ((index * 5) % 6)}px`,
  opacity: 0.35 + ((index * 7) % 55) / 100,
}));

function Snowfall() {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 overflow-hidden">{SNOW.map((flake, index) => <span key={index} className="absolute -top-4 rounded-full bg-white" style={{ left: flake.left, width: flake.size, height: flake.size, opacity: flake.opacity, animation: `blazedSnow ${flake.duration} linear ${flake.delay} infinite` }} />)}</div>;
}

function productGroup(product: WooProduct): "wear" | "small" {
  const text = `${product.name} ${product.categories.map((item) => item.name).join(" ")} ${product.tags.map((item) => item.name).join(" ")}`.toLowerCase();
  return /sock|socken|mug|tasse|cap|boxer|unter|accessor/.test(text) ? "small" : "wear";
}

function imageFor(product: WooProduct): string {
  return product.images[0]?.src || "/images/blazed-giftcard-product.jpg";
}

function ProductCard({ product, group }: { product: WooProduct; group: "wear" | "small" }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const price = product.sale_price || product.price || product.regular_price || "0";
  const canDirectAdd = product.attributes.length === 0;

  function add() {
    if (!canDirectAdd) return;
    addToCart({ id: product.id, name: product.name, price, image: imageFor(product), size: "", color: "", quantity: 1, slug: product.slug, source: product.source, isSaleProduct: Boolean(product.sale_price) });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return <article className="group overflow-hidden border border-[#171512]/10 bg-[#fffaf1]">
    <Link href={`/shop/${product.slug}`} className="relative block aspect-square overflow-hidden bg-[#e8dfd3]">
      <img src={imageFor(product)} alt={product.images[0]?.alt || product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      {product.sale_price && <span className="absolute left-3 top-3 bg-[#d6e85d] px-2 py-1 font-body text-[10px] font-bold uppercase tracking-widest">Sale</span>}
    </Link>
    <div className="p-4 sm:p-5">
      <p className="font-body text-[10px] font-bold uppercase tracking-[.18em] text-[#923844]">{group === "small" ? "Kleine Geschenke" : "Wear"}</p>
      <Link href={`/shop/${product.slug}`} className="mt-2 block font-heading text-xl leading-tight text-[#171512] hover:text-[#923844]">{product.name}</Link>
      <div className="mt-4 flex items-center justify-between gap-3">
        <strong className="font-body text-sm">{Number(price).toFixed(2).replace(".", ",")} €</strong>
        {canDirectAdd ? <button type="button" onClick={add} className="rounded-full bg-[#173a2b] px-3 py-2 font-body text-[10px] font-bold uppercase tracking-wider text-[#f5efe5]">{added ? "Im Warenkorb ✓" : "In den Warenkorb"}</button> : <Link href={`/shop/${product.slug}`} className="rounded-full bg-[#173a2b] px-3 py-2 font-body text-[10px] font-bold uppercase tracking-wider text-[#f5efe5]">Auswählen</Link>}
      </div>
    </div>
  </article>;
}

export default function WeihnachtsgeschenkePage({ products }: { products: WooProduct[] }) {
  const [filter, setFilter] = useState<"all" | "wear" | "small">("all");
  const available = products.filter((product) => product.stock_status !== "outofstock");
  const selected = useMemo(() => available.filter((product) => filter === "all" || productGroup(product) === filter).slice(0, 8), [available, filter]);
  const eventProducts = available.slice(0, 4);
  const heroImage = available[0]?.images[0]?.src || "/images/blazed-giftcard-product.jpg";

  return <>
    <Snowfall />
    <main className="relative overflow-hidden bg-[#f5efe5] text-[#171512]">
      <section className="relative overflow-hidden bg-[#173a2b] px-6 py-24 text-[#f5efe5] sm:px-10 lg:px-20 lg:py-32">
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#d6e85d]/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Christmas Gift Guide · Blazed Edition</p><h1 className="mt-5 max-w-4xl font-heading text-6xl leading-[.86] tracking-[-.05em] sm:text-8xl lg:text-[8rem]">Geschenke mit <span className="text-[#d6e85d]">Haltung.</span></h1><p className="mt-7 max-w-xl font-body text-base leading-7 text-[#f5efe5]/75 sm:text-lg">Für Menschen mit eigenem Geschmack: tragbare Pieces, kleine Geschenke und Gutscheine für die entspannte Seite der Feiertage.</p><div className="mt-8 flex flex-wrap gap-3"><a href="#geschenke" className="rounded-full bg-[#d6e85d] px-5 py-3 font-body text-xs font-bold uppercase tracking-wider text-[#171512]">Geschenke entdecken ↓</a><a href="#gutscheine" className="rounded-full border border-white/30 px-5 py-3 font-body text-xs font-bold uppercase tracking-wider">Gutscheine verschenken</a></div><div className="mt-7 flex flex-wrap gap-2 font-body text-[10px] uppercase tracking-wider text-[#f5efe5]/75"><span className="rounded-full border border-white/20 px-3 py-2">Echte Blazed Produkte</span><span className="rounded-full border border-white/20 px-3 py-2">Digital oder physisch</span><span className="rounded-full border border-white/20 px-3 py-2">Highnachtsmarkt-Abholung</span></div></div>
          <div className="mx-auto w-full max-w-md rotate-2 bg-[#fffaf1] p-3 text-[#173a2b] shadow-2xl"><img src={heroImage} alt="Blazed Geschenkidee" className="aspect-square w-full object-cover" /><div className="p-4 font-heading text-2xl">Gifts with a little attitude.<span className="mt-2 block font-body text-[10px] font-bold uppercase tracking-[.2em]">Blazed Outfitters · Christmas Edition</span></div></div>
        </div>
      </section>

      <section id="geschenke" className="mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-20"><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><a href="#produkte" className="border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl">Kleine Geschenke</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">Socken, Tassen, Boxer und Caps.</span></a><a href="#produkte" className="border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl">Für den Style</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">T-Shirts, Pullover und Pieces für jeden Tag.</span></a><a href="#gutscheine" className="border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl">Ohne Größenstress</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">Digitale Gutscheine direkt per E-Mail.</span></a><a href="#highnachtsmarkt" className="border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl">Highnachtsmarkt</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">Vorbestellen und beim Event abholen.</span></a></div></section>

      <section id="produkte" className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-20"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Geschenkideen</p><h2 className="mt-3 font-heading text-5xl leading-none sm:text-6xl">Pieces, die man wirklich tragen will.</h2></div><p className="max-w-sm font-body text-sm leading-6 text-[#71695f]">Live aus dem aktuellen Produktkatalog. Varianten und Bestand werden auf der Produktseite geprüft.</p></div><div className="mb-6 flex flex-wrap gap-2">{([['all','Alle'],['wear','Wear'],['small','Kleine Geschenke']] as const).map(([value,label]) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-full border px-4 py-2 font-body text-xs font-bold uppercase tracking-wider ${filter === value ? 'border-[#173a2b] bg-[#173a2b] text-[#f5efe5]' : 'border-black/15 text-[#71695f]'}`}>{label}</button>)}</div>{selected.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{selected.map((product) => <ProductCard key={product.slug} product={product} group={productGroup(product)} />)}</div> : <div className="border border-black/10 bg-[#fffaf1] p-10 text-center font-body text-sm text-[#71695f]">Aktuell sind keine passenden Produkte verfügbar.</div>}</section>

      <section id="gutscheine" className="mx-6 mb-20 grid overflow-hidden bg-[#923844] text-[#fff8ef] sm:mx-10 sm:grid-cols-[.9fr_1.1fr] lg:mx-auto lg:max-w-7xl lg:grid-cols-2"><img src="/images/blazed-giftcard-product.jpg" alt="Digitaler Blazed Gutschein" className="h-full min-h-72 w-full object-cover" /><div className="p-8 sm:p-12"><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Geschenk ohne Größenstress</p><h2 className="mt-4 font-heading text-6xl leading-[.9]">Give a little Blazed.</h2><p className="mt-5 max-w-lg font-body text-sm leading-7 text-white/80">Du willst nichts Falsches schenken? Schenk Auswahl. Der digitale Gutschein kommt direkt per E-Mail und lässt Raum für den eigenen Geschmack.</p><div className="mt-6 flex flex-wrap gap-2">{[10,25,50,100,150].map((value) => <span key={value} className="rounded-full border border-white/35 px-3 py-2 font-body text-xs font-bold">{value} €</span>)}</div><Link href="/gutschein" className="mt-8 inline-flex rounded-full bg-[#d6e85d] px-5 py-3 font-body text-xs font-bold uppercase tracking-wider text-[#171512]">Gutschein kaufen →</Link></div></section>

      <section id="highnachtsmarkt" className="bg-[#173a2b] px-6 py-20 text-[#f5efe5] sm:px-10 lg:px-20"><div className="mx-auto max-w-7xl"><div className="grid gap-8 lg:grid-cols-[1fr_360px]"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Highnachtsmarkt Edition</p><h2 className="mt-4 max-w-3xl font-heading text-6xl leading-[.9] sm:text-7xl">Vorbestellen. Abholen. Weihnachten mitnehmen.</h2></div><p className="font-body text-sm leading-7 text-white/70">Die ausgewählte Blazed Edition für den Highnachtsmarkt. Vorverkauf bis 03.12.2026. Abholung beim Event möglich.</p></div><div className="mt-10 flex flex-wrap gap-2 font-body text-[10px] uppercase tracking-wider text-white/75"><span className="rounded-full border border-white/25 px-3 py-2">Vorverkauf bis 03.12.</span><span className="rounded-full border border-white/25 px-3 py-2">Abholung beim Highnachtsmarkt</span><span className="rounded-full border border-white/25 px-3 py-2">Limitierte Auswahl</span></div><div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{eventProducts.map((product) => <ProductCard key={product.slug} product={product} group={productGroup(product)} />)}</div></div></section>

      <section className="mx-auto max-w-5xl px-6 py-20 sm:px-10"><div className="grid gap-8 md:grid-cols-2"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Gut zu wissen</p><h2 className="mt-4 font-heading text-5xl leading-none">Kein Geschenk-Drama.</h2></div><div className="space-y-5 font-body text-sm leading-7 text-[#71695f]"><p><strong className="text-[#171512]">Wie funktioniert der Vorverkauf?</strong><br />Du wählst ein Produkt, legst es in den Warenkorb und bestellst wie gewohnt. Varianten und Verfügbarkeit werden auf der Produktseite geprüft.</p><p><strong className="text-[#171512]">Wie kommt der Gutschein an?</strong><br />Der digitale Gutschein wird nach erfolgreicher Zahlung per E-Mail zugestellt.</p><p><strong className="text-[#171512]">Kann ich beim Highnachtsmarkt abholen?</strong><br />Für die Edition ist eine Abholung beim Event vorgesehen. Die endgültigen Abholinformationen werden beim Checkout bestätigt.</p></div></div></section>
    </main>
  </>;
}

export const giftGuideSnowCss = `@keyframes blazedSnow { 0% { transform: translate3d(0,-5vh,0) rotate(0deg); } 100% { transform: translate3d(24px,110vh,0) rotate(360deg); } }`;
