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
  const text = `${product.name} ${product.short_description ?? ""} ${product.categories.map((item) => item.name).join(" ")} ${product.tags.map((item) => item.name).join(" ")}`.toLowerCase();
  return /sock|socken|mug|tasse|cap|boxer|unter|accessor|beanie|bucket|fischerhut|fischer-hut|tasche|bag|sticker|schlüssel|key|tote/.test(text) ? "small" : "wear";
}

function effectivePrice(product: WooProduct): number {
  return Number(product.sale_price || product.price || product.regular_price || 0);
}

const BUDGETS = [
  { id: "unter-30", label: "Unter 30 €", max: 30, description: "Kleine Geschenke, Accessoires und unkomplizierte Mitbringsel." },
  { id: "unter-50", label: "Unter 50 €", max: 50, description: "T-Shirts und Lieblingsstücke für den täglichen Blazed Look." },
  { id: "unter-100", label: "Unter 100 €", max: 100, description: "Hoodies, Pullover und besondere Pieces zum Verschenken." },
] as const;

function imageFor(product: WooProduct): string {
  return product.images[0]?.src || "/images/blazed-giftcard-product.jpg";
}

function ProductCard({ product, group }: { product: WooProduct; group: "wear" | "small" }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const price = product.sale_price || product.price || product.regular_price || "0";
  const canDirectAdd = product.attributes.length === 0;

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientY - rect.top) / rect.height - 0.5) * -5;
    const y = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
    setTilt({ x, y });
  }

  function add() {
    if (!canDirectAdd) return;
    addToCart({ id: product.id, name: product.name, price, image: imageFor(product), size: "", color: "", quantity: 1, slug: product.slug, source: product.source, isSaleProduct: Boolean(product.sale_price) });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return <article onPointerMove={handlePointerMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })} style={{ transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }} className="group relative overflow-hidden border border-[#171512]/10 bg-[#fffaf1] shadow-[0_12px_30px_rgba(23,21,18,.06)] transition-[transform,box-shadow] duration-300 hover:shadow-[0_24px_50px_rgba(23,21,18,.18)]">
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
  const selected = useMemo(() => available.filter((product) => filter === "all" || productGroup(product) === filter).slice(0, filter === "small" ? 16 : 8), [available, filter]);
  const accessoryProducts = useMemo(() => available.filter((product) => productGroup(product) === "small").slice(0, 12), [available]);
  const budgetProducts = useMemo(() => BUDGETS.map((budget) => ({
    ...budget,
    products: available.filter((product) => effectivePrice(product) > 0 && effectivePrice(product) <= budget.max).slice(0, 4),
  })), [available]);
  const heroImage = available[0]?.images[0]?.src || "/images/blazed-giftcard-product.jpg";

  return <>
    <Snowfall />
    <main className="relative overflow-hidden bg-[#f5efe5] text-[#171512]">
      <section className="relative overflow-hidden bg-[#173a2b] px-6 py-24 text-[#f5efe5] sm:px-10 lg:px-20 lg:py-32">
        <div className="gift-garland absolute inset-x-0 top-0 h-20 opacity-90" aria-hidden="true"><span className="gift-garland-line" /><i /><i /><i /><i /><i /><i /><i /></div>
        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#d6e85d]/15 blur-3xl" />
        <div className="absolute left-[8%] top-32 text-3xl text-[#d6e85d]/50 gift-twinkle" aria-hidden="true">✦</div>
        <div className="absolute right-[44%] top-24 text-xl text-white/40 gift-twinkle [animation-delay:1.5s]" aria-hidden="true">✧</div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Christmas Gift Guide · Blazed Edition</p><h1 className="mt-5 max-w-4xl font-heading text-6xl leading-[.86] tracking-[-.05em] sm:text-8xl lg:text-[8rem]">Geschenke mit <span className="text-[#d6e85d]">Haltung.</span></h1><p className="mt-7 max-w-xl font-body text-base leading-7 text-[#f5efe5]/75 sm:text-lg">Für Menschen mit eigenem Geschmack: tragbare Pieces, kleine Geschenke und Gutscheine für die entspannte Seite der Feiertage.</p><div className="mt-8 flex flex-wrap gap-3"><a href="#geschenke" className="rounded-full bg-[#d6e85d] px-5 py-3 font-body text-xs font-bold uppercase tracking-wider text-[#171512]">Geschenke entdecken ↓</a><a href="#gutscheine" className="rounded-full border border-white/30 px-5 py-3 font-body text-xs font-bold uppercase tracking-wider">Gutscheine verschenken</a></div><div className="mt-7 flex flex-wrap gap-2 font-body text-[10px] uppercase tracking-wider text-[#f5efe5]/75"><span className="rounded-full border border-white/20 px-3 py-2">Echte Blazed Produkte</span><span className="rounded-full border border-white/20 px-3 py-2">Digital oder physisch</span><span className="rounded-full border border-white/20 px-3 py-2">Warm kuratiert</span></div></div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="gift-tree" aria-hidden="true"><span className="gift-tree-star">✦</span><span className="gift-tree-top" /><span className="gift-tree-middle" /><span className="gift-tree-bottom" /><span className="gift-tree-trunk" /><span className="gift-tree-light light-one" /><span className="gift-tree-light light-two" /><span className="gift-tree-light light-three" /></div>
            <div className="gift-boxes" aria-hidden="true"><span className="gift-box gift-box-berry" /><span className="gift-box gift-box-gold" /><span className="gift-box gift-box-lime" /></div>
            <div className="mx-auto w-full rotate-2 bg-[#fffaf1] p-3 text-[#173a2b] shadow-2xl"><img src={heroImage} alt="Blazed Geschenkidee" className="aspect-square w-full object-cover" /><div className="p-4 font-heading text-2xl">Gifts with a little attitude.<span className="mt-2 block font-body text-[10px] font-bold uppercase tracking-[.2em]">Blazed Outfitters · Christmas Edition</span></div></div>
          </div>
        </div>
      </section>

      <section id="geschenke" className="relative mx-auto max-w-7xl px-6 py-20 sm:px-10 lg:px-20"><div className="absolute left-1/2 top-8 h-40 w-40 -translate-x-1/2 rounded-full bg-[#d6e85d]/15 blur-3xl" /><div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><a href="#unter-30" className="group gift-finder-card border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl transition-colors group-hover:text-[#923844]">Unter 30 €</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">Kleine Geschenke, Accessoires und Mitbringsel.</span><span className="mt-5 block font-body text-[10px] font-bold uppercase tracking-widest text-[#923844]">Budget öffnen ↗</span></a><a href="#unter-50" className="group gift-finder-card border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl transition-colors group-hover:text-[#923844]">Unter 50 €</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">T-Shirts und tragbare Lieblingsstücke.</span><span className="mt-5 block font-body text-[10px] font-bold uppercase tracking-widest text-[#923844]">Budget öffnen ↗</span></a><a href="#gutscheine" className="group gift-finder-card border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl transition-colors group-hover:text-[#923844]">Gutscheine</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">10 bis 150 € direkt als Geschenk auswählen.</span><span className="mt-5 block font-body text-[10px] font-bold uppercase tracking-widest text-[#923844]">Gutschein kaufen ↗</span></a><a href="#unter-100" className="group gift-finder-card border border-black/10 bg-[#fffaf1] p-5"><strong className="font-heading text-2xl transition-colors group-hover:text-[#923844]">Unter 100 €</strong><span className="mt-3 block font-body text-xs leading-5 text-[#71695f]">Hoodies, Pullover und besondere Pieces.</span><span className="mt-5 block font-body text-[10px] font-bold uppercase tracking-widest text-[#923844]">Budget öffnen ↗</span></a></div></section>

      <section id="budget-guide" className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-20"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Geschenkideen nach Budget</p><h2 className="mt-3 font-heading text-5xl leading-none sm:text-6xl">Finde dein Geschenk.</h2></div><p className="max-w-sm font-body text-sm leading-6 text-[#71695f]">Alle Karten kommen aus dem aktuellen Katalog und zeigen den jeweils gültigen Verkaufspreis.</p></div><div className="grid gap-5 lg:grid-cols-3">{budgetProducts.map((budget) => <section key={budget.id} id={budget.id} className="scroll-mt-24 border border-black/10 bg-[#fffaf1] p-5"><div className="mb-5"><p className="font-body text-[10px] font-bold uppercase tracking-[.2em] text-[#923844]">Geschenke</p><h3 className="mt-1 font-heading text-4xl leading-none">{budget.label}</h3><p className="mt-3 font-body text-xs leading-5 text-[#71695f]">{budget.description}</p></div>{budget.products.length ? <div className="grid grid-cols-2 gap-3">{budget.products.map((product) => <Link key={product.slug} href={`/shop/${product.slug}`} className="group"><div className="relative aspect-square overflow-hidden bg-[#e8dfd3]"><img src={imageFor(product)} alt={product.images[0]?.alt || product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div><p className="mt-2 line-clamp-2 font-heading text-base leading-tight group-hover:text-[#923844]">{product.name}</p><p className="mt-1 font-body text-xs font-bold">{Number(effectivePrice(product)).toFixed(2).replace(".", ",")} €</p></Link>)}</div> : <p className="font-body text-sm text-[#71695f]">Aktuell keine passenden Produkte verfügbar.</p>}<a href="#gutscheine" className="mt-5 inline-flex font-body text-[10px] font-bold uppercase tracking-widest text-[#923844]">Oder Gutschein verschenken →</a></section>)}</div></section>

      <section id="accessoires" className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-20"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Kleine Geschenke</p><h2 className="mt-3 font-heading text-5xl leading-none sm:text-6xl">Accessoires zum Verschenken.</h2></div><p className="max-w-sm font-body text-sm leading-6 text-[#71695f]">Mehr Auswahl für kleine Budgets: Caps, Beanies, Fischerhüte, Socken, Tassen und weitere Blazed Details.</p></div>{accessoryProducts.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{accessoryProducts.map((product) => <ProductCard key={product.slug} product={product} group="small" />)}</div> : <div className="border border-black/10 bg-[#fffaf1] p-10 text-center font-body text-sm text-[#71695f]">Aktuell sind keine passenden Accessoires verfügbar.</div>}</section>

      <section id="produkte" className="mx-auto max-w-7xl px-6 pb-20 sm:px-10 lg:px-20"><div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Geschenkideen</p><h2 className="mt-3 font-heading text-5xl leading-none sm:text-6xl">Pieces, die man wirklich tragen will.</h2></div><p className="max-w-sm font-body text-sm leading-6 text-[#71695f]">Live aus dem aktuellen Produktkatalog. Varianten und Bestand werden auf der Produktseite geprüft.</p></div><div className="mb-6 flex flex-wrap gap-2">{([['all','Alle'],['wear','Wear'],['small','Kleine Geschenke']] as const).map(([value,label]) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-full border px-4 py-2 font-body text-xs font-bold uppercase tracking-wider ${filter === value ? 'border-[#173a2b] bg-[#173a2b] text-[#f5efe5]' : 'border-black/15 text-[#71695f]'}`}>{label}</button>)}</div>{selected.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">{selected.map((product) => <ProductCard key={product.slug} product={product} group={productGroup(product)} />)}</div> : <div className="border border-black/10 bg-[#fffaf1] p-10 text-center font-body text-sm text-[#71695f]">Aktuell sind keine passenden Produkte verfügbar.</div>}</section>

      <section id="gutscheine" className="mx-6 mb-20 grid overflow-hidden bg-[#923844] text-[#fff8ef] sm:mx-10 sm:grid-cols-[.9fr_1.1fr] lg:mx-auto lg:max-w-7xl lg:grid-cols-2"><img src="/images/blazed-giftcard-product.jpg" alt="Digitaler Blazed Gutschein" className="h-full min-h-72 w-full object-cover" /><div className="p-8 sm:p-12"><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Geschenk ohne Größenstress</p><h2 className="mt-4 font-heading text-6xl leading-[.9]">Give a little Blazed.</h2><p className="mt-5 max-w-lg font-body text-sm leading-7 text-white/80">Du willst nichts Falsches schenken? Schenk Auswahl. Der digitale Gutschein kommt direkt per E-Mail und lässt Raum für den eigenen Geschmack.</p><div className="mt-6 flex flex-wrap gap-2">{[10,25,50,100,150].map((value) => <span key={value} className="rounded-full border border-white/35 px-3 py-2 font-body text-xs font-bold">{value} €</span>)}</div><Link href="/gutschein" className="mt-8 inline-flex rounded-full bg-[#d6e85d] px-5 py-3 font-body text-xs font-bold uppercase tracking-wider text-[#171512]">Gutschein kaufen →</Link></div></section>

      <section id="feiertage" className="relative overflow-hidden bg-[#7b343d] px-6 py-20 text-[#fff8ef] sm:px-10 lg:px-20"><div className="gift-warm-glow absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#d6e85d]/20 blur-3xl" /><div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.8fr_1.2fr] lg:items-center"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#d6e85d]">Für die Feiertage</p><h2 className="mt-4 max-w-xl font-heading text-6xl leading-[.9] sm:text-7xl">Warm verschenken. Ohne Zeitdruck.</h2><p className="mt-6 max-w-lg font-body text-sm leading-7 text-white/80">Ob kleines Mitbringsel, Lieblingspiece oder Gutschein: Such dir in Ruhe etwas aus, das wirklich zu der Person passt. Alles kommt direkt aus dem aktuellen Blazed Shop.</p><Link href="#produkte" className="mt-7 inline-flex rounded-full bg-[#d6e85d] px-5 py-3 font-body text-xs font-bold uppercase tracking-wider text-[#171512]">Geschenke entdecken →</Link></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><div className="gift-box-card"><span className="gift-box-large gift-box-card-berry" /><strong>Kleine Freude</strong><span>Unter 25 €</span></div><div className="gift-box-card"><span className="gift-box-large gift-box-card-gold" /><strong>Für den Style</strong><span>Tragbare Lieblingsstücke</span></div><div className="gift-box-card col-span-2 sm:col-span-1"><span className="gift-box-large gift-box-card-lime" /><strong>Ohne Größenstress</strong><span>Gutschein direkt per E-Mail</span></div></div></div></section>

      <section className="mx-auto max-w-5xl px-6 py-20 sm:px-10"><div className="grid gap-8 md:grid-cols-2"><div><p className="font-body text-[10px] font-bold uppercase tracking-[.3em] text-[#923844]">Gut zu wissen</p><h2 className="mt-4 font-heading text-5xl leading-none">Kein Geschenk-Drama.</h2></div><div className="space-y-5 font-body text-sm leading-7 text-[#71695f]"><p><strong className="text-[#171512]">Wie finde ich das passende Geschenk?</strong><br />Nutze die Kategorien und Geschenkideen auf der Seite. Varianten und Verfügbarkeit werden auf der jeweiligen Produktseite geprüft.</p><p><strong className="text-[#171512]">Wie kommt der Gutschein an?</strong><br />Der digitale Gutschein wird nach erfolgreicher Zahlung per E-Mail zugestellt. So bleibt die Auswahl ganz entspannt.</p></div></div></section>
    </main>
  </>;
}

export const giftGuideSnowCss = `
@keyframes blazedSnow { 0% { transform: translate3d(0,-5vh,0) rotate(0deg); } 100% { transform: translate3d(24px,110vh,0) rotate(360deg); } }
@keyframes giftTwinkle { 0%,100% { opacity:.25; transform:scale(.8) rotate(0deg); } 50% { opacity:1; transform:scale(1.25) rotate(18deg); } }
@keyframes giftFloat { 0%,100% { transform:translate3d(0,0,0) rotate(-4deg); } 50% { transform:translate3d(0,-12px,0) rotate(4deg); } }
.gift-twinkle { animation:giftTwinkle 3s ease-in-out infinite; }
.gift-finder-card { position:relative; overflow:hidden; min-height:180px; transition:transform .35s ease, box-shadow .35s ease, border-color .35s ease; }
.gift-finder-card::after { content:'✦'; position:absolute; right:14px; bottom:0; color:rgba(146,56,68,.2); font:800 4rem Georgia,serif; transition:transform .35s ease; }
.gift-finder-card:hover { transform:translateY(-7px) rotate(-.5deg); border-color:rgba(146,56,68,.4); box-shadow:0 20px 40px rgba(23,21,18,.12); }
.gift-finder-card:hover::after { transform:rotate(22deg) scale(1.15); }
.gift-garland { pointer-events:none; }
.gift-tree { position:absolute; right:-8%; bottom:11%; z-index:-1; width:180px; height:250px; filter:drop-shadow(0 18px 22px rgba(0,0,0,.2)); }
.gift-tree-top,.gift-tree-middle,.gift-tree-bottom { position:absolute; left:50%; transform:translateX(-50%); clip-path:polygon(50% 0,100% 100%,0 100%); background:#28563d; }
.gift-tree-top { top:22px; width:82px; height:85px; }.gift-tree-middle { top:72px; width:132px; height:110px; background:#1f4935; }.gift-tree-bottom { top:132px; width:178px; height:128px; background:#173a2b; }.gift-tree-trunk { position:absolute; bottom:-4px; left:78px; width:24px; height:40px; background:#895b3e; }.gift-tree-star { position:absolute; top:-11px; left:77px; z-index:2; color:#d6e85d; font-size:28px; }.gift-tree-light { position:absolute; z-index:2; width:9px; height:9px; border-radius:999px; background:#d6e85d; box-shadow:0 0 12px #d6e85d; }.light-one{left:58px;top:106px}.light-two{left:111px;top:145px;background:#d5a85b;box-shadow:0 0 12px #d5a85b}.light-three{left:78px;top:192px;background:#923844;box-shadow:0 0 12px #923844}
.gift-boxes { position:absolute; right:-18px; bottom:2%; z-index:3; display:flex; align-items:end; gap:5px; transform:rotate(-4deg); }.gift-box { position:relative; display:block; width:56px; height:48px; border:2px solid rgba(23,21,18,.16); box-shadow:0 10px 15px rgba(0,0,0,.2); }.gift-box::before { content:''; position:absolute; left:22px; top:-7px; width:9px; height:60px; background:#d5a85b; }.gift-box::after { content:''; position:absolute; left:-2px; top:19px; width:56px; height:8px; background:#d5a85b; }.gift-box-berry{height:42px;background:#923844}.gift-box-gold{width:64px;height:58px;background:#d5a85b}.gift-box-lime{width:48px;height:37px;background:#d6e85d}.gift-box-gold::before,.gift-box-gold::after{background:#173a2b}.gift-box-lime::before,.gift-box-lime::after{background:#923844}
.gift-box-card { min-height:210px; display:flex; flex-direction:column; justify-content:end; gap:7px; border:1px solid rgba(255,255,255,.2); background:rgba(255,250,241,.12); padding:17px; }.gift-box-card strong { font-family:var(--font-col-heading, Georgia, serif); font-size:22px; line-height:1; }.gift-box-card span:last-child { color:rgba(255,248,239,.72); font-size:11px; line-height:1.45; }.gift-box-large { position:relative; display:block; width:78px; height:62px; margin-bottom:auto; border:2px solid rgba(23,21,18,.12); box-shadow:0 12px 20px rgba(0,0,0,.18); }.gift-box-large::before { content:''; position:absolute; left:32px; top:-8px; width:10px; height:70px; background:#d5a85b; }.gift-box-large::after { content:''; position:absolute; left:-2px; top:24px; width:78px; height:9px; background:#d5a85b; }.gift-box-card-berry{background:#923844}.gift-box-card-gold{background:#d5a85b}.gift-box-card-lime{background:#d6e85d}.gift-box-card-gold::before,.gift-box-card-gold::after{background:#173a2b}.gift-box-card-lime::before,.gift-box-card-lime::after{background:#923844}.gift-warm-glow{animation:giftFloat 7s ease-in-out infinite}
@media (max-width:640px) { .gift-tree { right:-28px; bottom:12%; transform:scale(.7); transform-origin:bottom right; opacity:.9; }.gift-boxes { right:-14px; transform:scale(.7) rotate(-4deg); transform-origin:bottom right; }.gift-box-card { min-height:180px; padding:13px; }.gift-box-large { transform:scale(.75); transform-origin:top left; margin-bottom:-5px; } }
.gift-garland-line { position:absolute; left:4%; right:4%; top:21px; height:2px; background:rgba(245,239,229,.35); box-shadow:0 0 12px rgba(214,232,93,.35); transform:rotate(1deg); }
.gift-garland i { position:absolute; top:16px; width:12px; height:12px; border-radius:999px; background:#d6e85d; box-shadow:0 0 16px #d6e85d; animation:giftTwinkle 2.4s ease-in-out infinite; }
.gift-garland i:nth-of-type(1) { left:10%; animation-delay:.1s; }
.gift-garland i:nth-of-type(2) { left:24%; background:#923844; box-shadow:0 0 16px #923844; animation-delay:.7s; }
.gift-garland i:nth-of-type(3) { left:38%; animation-delay:1.2s; }
.gift-garland i:nth-of-type(4) { left:52%; background:#923844; box-shadow:0 0 16px #923844; animation-delay:.4s; }
.gift-garland i:nth-of-type(5) { left:66%; animation-delay:1.6s; }
.gift-garland i:nth-of-type(6) { left:80%; background:#923844; box-shadow:0 0 16px #923844; animation-delay:.9s; }
.gift-garland i:nth-of-type(7) { left:91%; animation-delay:1.8s; }
`;
