'use client';

import Image from "next/image";
import Link from "next/link";
import { Fragment, useState, useEffect, useRef } from "react";
import type { WooProduct } from "@/lib/woocommerce";
import { colorToHex, isLightColor, getProductColors } from "@/lib/colors";
import TrustStrip from "@/app/components/TrustStrip";

/* ── constants ───────────────────────────────────────────────────────── */

const CATEGORY_TABS = [
  { label: "Alle",        tag: null },
  { label: "Hoodies",     tag: "hoodie" },
  { label: "Pullover",    tag: "pullover" },
  { label: "T-Shirts",    tag: "t-shirt" },
  { label: "Oversized",   tag: "oversized" },
  { label: "Accessoires", tag: "accessoires" },
] as const;

const SORT_OPTIONS = [
  { label: "Beliebt",  orderby: "popularity", order: "desc" },
  { label: "Neu",      orderby: "date",        order: "desc" },
  { label: "Preis ↑",  orderby: "price",       order: "asc"  },
  { label: "Preis ↓",  orderby: "price",       order: "desc" },
];


const PER_PAGE = 12;
const TEE_DUO_START = Date.parse("2026-11-18T08:00:00.000Z");

/* ── helpers ─────────────────────────────────────────────────────────── */

function useCountdown() {
  const [time, setTime] = useState({ h: "00", m: "00", s: "00" });
  useEffect(() => {
    function tick() {
      const now = new Date();
      const midnight = new Date(now);
      midnight.setHours(24, 0, 0, 0);
      const diff = Math.max(0, Math.floor((midnight.getTime() - now.getTime()) / 1000));
      setTime({
        h: String(Math.floor(diff / 3600)).padStart(2, "0"),
        m: String(Math.floor((diff % 3600) / 60)).padStart(2, "0"),
        s: String(diff % 60).padStart(2, "0"),
      });
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

async function apiFetch(params: {
  tag?: string | null;
  page?: number;
  per_page?: number;
  orderby?: string;
  order?: string;
  search?: string;
}): Promise<{ products: WooProduct[]; total: number }> {
  const qs = new URLSearchParams({ per_page: String(params.per_page ?? PER_PAGE), page: String(params.page ?? 1) });
  if (params.tag)     qs.set("tag",     params.tag);
  if (params.orderby) qs.set("orderby", params.orderby);
  if (params.order)   qs.set("order",   params.order);
  if (params.search)  qs.set("search",  params.search);

  const res = await fetch(`/api/products?${qs}`);
  const total = parseInt(res.headers.get("X-Total-Count") ?? "0", 10);
  const products: WooProduct[] = res.ok ? await res.json() : [];
  return { products, total };
}

/* ── product card ────────────────────────────────────────────────────── */

function ShopCard({
  product,
  index,
  isBestseller,
  countdown,
}: {
  product: WooProduct;
  index: number;
  isBestseller: boolean;
  countdown: { h: string; m: string; s: string };
}) {
  const isOnSale  = !!product.sale_price && product.sale_price !== product.regular_price && product.sale_price !== "";
  const soldOut   = product.stock_status === "outofstock";
  const lowStock  = typeof product.stock_quantity === "number" && product.stock_quantity > 0 && product.stock_quantity <= 4;
  const isNew     = product.tags.some((t) => /^(neu|new)$/i.test(t.slug));
  const isLimited = product.tags.some((t) => /limited|limitiert/i.test(t.slug));
  const isEarlyOffer = product.tags.some((t) => /frühangebot|fruehangebot|blackweek/i.test(t.slug));

  const badge = soldOut     ? { label: "Ausverkauft", cls: "bg-ink3 text-paper" } :
                isEarlyOffer? { label: "Black Week",  cls: "bg-sage text-paper" } :
                isOnSale    ? { label: "Sale",         cls: "bg-sage text-paper" } :
                isBestseller? { label: "🔥 Bestseller",cls: "bg-tan text-ink"   } :
                isNew       ? { label: "Neu",          cls: "bg-ink text-paper"  } :
                isLimited   ? { label: "Limited",      cls: "bg-ink text-paper"  } :
                null;

  const colors = getProductColors(product);

  return (
    <li style={{ animation: `fadeInUp 0.4s ease ${(index % PER_PAGE) * 55}ms both` }}>
      <Link href={`/shop/${product.slug}`} className="group block">
        {/* Image */}
        <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
          <div
            className="relative aspect-square bg-white overflow-hidden"
            style={{ clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%)' }}
          >
            {product.images[0]?.src ? (
              <Image
                src={product.images[0].src}
                alt={product.images[0].alt || product.name}
                fill
                unoptimized
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full bg-paper3" />
            )}

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300" />

            {/* Quick Add */}
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
              <div className="bg-paper text-ink text-center py-2.5 font-body text-[10px] tracking-[0.2em] uppercase shadow-sm">
                Quick Add
              </div>
            </div>

            {/* Badge */}
            {badge && (
              <span className={`absolute top-2 left-2 font-body text-[9px] tracking-widest uppercase px-2 py-0.5 ${badge.cls}`}>
                {badge.label}
              </span>
            )}
          </div>
        </div>

        {/* Info */}
        <div>
          {product.categories[0] && (
            <p className="font-body text-[9px] tracking-widest uppercase text-tan mb-1">
              {product.categories[0].name}
            </p>
          )}
          <p className="font-heading text-lg leading-tight text-ink group-hover:text-sage transition-colors mb-1">
            {product.name}
          </p>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              {isOnSale ? (
                <>
                  <span className="font-body text-sm text-sage">€{product.sale_price}</span>
                  <span className="font-body text-xs text-ink3 line-through">€{product.regular_price}</span>
                </>
              ) : (
                <span className="font-body text-sm text-ink">
                  {product.price ? `€${product.price}` : ""}
                </span>
              )}
            </div>

            {/* Color dots */}
            {colors.length > 0 && (
              <div className="flex items-center gap-1">
                {colors.slice(0, 4).map((color) => (
                  <span
                    key={color}
                    title={color}
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: colorToHex(color),
                      boxShadow: isLightColor(color) ? "0 0 0 1px #D5CCC0" : undefined,
                    }}
                  />
                ))}
                {colors.length > 4 && (
                  <span className="font-body text-[9px] text-ink3 leading-none">+{colors.length - 4}</span>
                )}
              </div>
            )}
          </div>

          {lowStock && (
            <p className="font-body text-[10px] text-sage mt-1">
              Nur noch {product.stock_quantity} verfügbar
            </p>
          )}
          {isOnSale && (
            <p className="font-body text-[10px] text-ink3 mt-0.5">
              🕐 Endet in {countdown.h}:{countdown.m}:{countdown.s}
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}

function GiftCardShopCard() {
  return (
    <li>
      <Link href="/gutschein" className="group block">
        <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
          <div className="relative aspect-square overflow-hidden bg-white">
            <Image
              src="/images/blazed-giftcard-product.jpg"
              alt="Blazed Outfitters Gutschein"
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-contain p-3 transition-transform duration-500 group-hover:scale-105"
            />
            <span className="absolute left-2 top-2 bg-ink px-2 py-0.5 font-body text-[9px] uppercase tracking-widest text-paper">Digital</span>
          </div>
        </div>
        <div>
          <p className="mb-1 font-body text-[9px] uppercase tracking-widest text-tan">Geschenkidee</p>
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate font-heading text-lg leading-tight text-ink transition-colors group-hover:text-sage">Blazed Gutschein</p>
            <p className="shrink-0 font-body text-sm text-ink">ab 10 €</p>
          </div>
        </div>
      </Link>
    </li>
  );
}

function TeeDuoShopCard() {
  return (
    <li>
      <Link href="/tee-duo" className="group block">
        <div className="mb-3 transition-[filter] duration-300 group-hover:drop-shadow-[4px_4px_0_rgba(200,240,48,0.3)]">
          <div className="relative aspect-square overflow-hidden bg-white">
            <Image src="/api/sb-image?path=blazed_outfitters%2F1f44d7f5-070f-4282-b14f-614d76503ec4%2FMarine_blue_Zip_hoodie_mit_Mode.jpg" alt="Blazed Duo Day" fill unoptimized sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
            <span className="absolute left-2 top-2 bg-[#c8f030] px-2 py-0.5 font-body text-[9px] uppercase tracking-widest text-ink">Duo Day</span>
          </div>
        </div>
        <div>
          <p className="mb-1 font-body text-[9px] uppercase tracking-widest text-tan">Black Week Bundle</p>
          <div className="flex items-baseline justify-between gap-2"><p className="truncate font-heading text-lg leading-tight text-ink transition-colors group-hover:text-sage">Choose your Duo</p><p className="shrink-0 font-body text-sm text-ink">ab 39,90 €</p></div>
          <p className="mt-1 font-body text-[10px] text-ink3">T-Shirt · Pullover · Hoodie</p>
        </div>
      </Link>
    </li>
  );
}

/* ── skeleton card ───────────────────────────────────────────────────── */

function SkeletonCard() {
  return (
    <li className="animate-pulse">
      <div className="aspect-square bg-paper3 mb-3" />
      <div className="space-y-2">
        <div className="h-2 bg-paper3 rounded w-1/4" />
        <div className="h-4 bg-paper3 rounded w-2/3" />
        <div className="h-3 bg-paper3 rounded w-1/5" />
      </div>
    </li>
  );
}

/* ── shipping banner ─────────────────────────────────────────────────── */

function ShippingBanner() {
  return (
    <li className="col-span-full">
      <div className="flex items-center justify-center gap-3 py-4 bg-paper2 border-y border-paper3">
        <span className="text-base" aria-hidden="true">🚚</span>
        <p className="font-body text-[10px] tracking-[0.2em] uppercase text-ink3">
          Kostenloser Versand in Deutschland · Lieferzeit: 4–7 Werktage
        </p>
      </div>
    </li>
  );
}

/* ── main component ──────────────────────────────────────────────────── */

export default function ShopPage({
  initialProducts,
  initialTotal,
}: {
  initialProducts: WooProduct[];
  initialTotal: number;
}) {
  const [products, setProducts]   = useState<WooProduct[]>(initialProducts);
  const [total, setTotal]         = useState(initialTotal);
  const [page, setPage]           = useState(1);
  const [loading, setLoading]     = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortIdx, setSortIdx]     = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [teeDuoLive, setTeeDuoLive] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const countdown = useCountdown();

  useEffect(() => {
    const timer = window.setTimeout(() => setTeeDuoLive(Date.now() >= TEE_DUO_START), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const activeSort = SORT_OPTIONS[sortIdx];
  const displayProducts = products;
  const hasMore = products.length < total;
  const showChips = activeTag !== null || sortIdx !== 0 || searchQuery !== "";

  /* fetch helpers */
  async function fetchPage1(tag: string | null, sort: typeof SORT_OPTIONS[number], search?: string) {
    setLoading(true);
    setPage(1);
    const { products: p, total: t } = await apiFetch({
      tag,
      page: 1,
      per_page: PER_PAGE,
      orderby: sort.orderby,
      order:   sort.order,
      search,
    });
    setProducts(p);
    setTotal(t);
    setLoading(false);
  }

  async function handleCategoryChange(tag: string | null) {
    if (tag === activeTag) return;
    setActiveTag(tag);
    setSearchQuery("");
    setSearchInput("");
    await fetchPage1(tag, SORT_OPTIONS[sortIdx]);
  }

  async function handleSortChange(idx: number) {
    if (idx === sortIdx) return;
    setSortIdx(idx);
    await fetchPage1(activeTag, SORT_OPTIONS[idx], searchQuery || undefined);
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchQuery(q);
    setActiveTag(null);
    await fetchPage1(null, SORT_OPTIONS[sortIdx], q || undefined);
  }

  async function handleLoadMore() {
    const nextPage = page + 1;
    setLoadingMore(true);
    const { products: more } = await apiFetch({
      tag:      activeTag,
      page:     nextPage,
      per_page: PER_PAGE,
      orderby:  activeSort.orderby,
      order:    activeSort.order,
      search:   searchQuery || undefined,
    });
    setProducts((prev) => [...prev, ...more]);
    setPage(nextPage);
    setLoadingMore(false);
  }

  function resetFilters() {
    setActiveTag(null);
    setSortIdx(0);
    setSearchQuery("");
    setSearchInput("");
    setProducts(initialProducts);
    setTotal(initialTotal);
    setPage(1);
  }

  /* ── render ──────────────────────────────────────────────────────── */
  return (
    <main className="flex-1 bg-paper">

      {/* ── HERO STRIP ─────────────────────────────────────────────── */}
      <section className="bg-ink text-paper px-6 py-12">
        <div
          className="max-w-7xl mx-auto"
          style={{ animation: "fadeIn 0.6s ease both" }}
        >
          <p className="font-body text-[10px] tracking-[0.3em] uppercase text-tan mb-3">
            Frankfurt · Spring 2026
          </p>
          <h1 className="font-heading text-[clamp(3rem,8vw,6rem)] leading-none text-paper mb-4">
            Die Kollektion
          </h1>
          <div className="flex flex-wrap items-center gap-6">
            <p className="font-body text-sm text-ink3">Streetwear für Menschen mit Haltung.</p>
            <span className="font-body text-xs tracking-widest uppercase text-tan border-l border-ink3/40 pl-6">
              {total > 0 ? `${total} Produkte` : "47 Produkte"}
            </span>
          </div>
        </div>
      </section>

      <TrustStrip />

      {/* ── STICKY FILTER BAR ──────────────────────────────────────── */}
      <div className="sticky top-16 z-40 bg-paper/95 backdrop-blur-sm border-b border-paper3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          {/* Mobile: two stacked rows — Desktop: single row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 sm:h-14">

            {/* Row 1: Category tabs — scrollable, with fade hint */}
            <div className="relative flex-1 min-w-0">
              {/* Fade-out on right edge to hint scroll */}
              <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-paper/95 to-transparent z-10 sm:hidden" />
              <div
                className="flex items-center gap-1 overflow-x-auto py-3 sm:py-0 sm:h-14"
                style={{ scrollbarWidth: "none" }}
              >
                {CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.label}
                    onClick={() => handleCategoryChange(tab.tag)}
                    disabled={loading}
                    className={[
                      "shrink-0 font-body text-[11px] tracking-[0.18em] uppercase px-4 h-9 sm:h-8 transition-colors whitespace-nowrap rounded-sm",
                      activeTag === tab.tag
                        ? "bg-ink text-paper"
                        : "bg-paper2 text-ink3 hover:text-ink hover:bg-paper3 disabled:opacity-40 sm:bg-transparent",
                    ].join(" ")}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 2 (mobile) / Right section (desktop): Search + Sort */}
            <div className="flex items-center gap-2 pb-3 sm:pb-0 border-t border-paper3 sm:border-t-0 pt-2 sm:pt-0">

              {/* Search */}
              <form onSubmit={handleSearch} className="relative flex-1 sm:flex-none flex items-center">
                <svg
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-ink3 pointer-events-none"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  ref={searchRef}
                  type="search"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Suchen…"
                  className="font-body text-xs h-9 sm:h-8 pl-8 pr-3 bg-paper2 border border-paper3 focus:border-ink focus:outline-none text-ink placeholder:text-ink3 w-full sm:w-28 sm:focus:w-40 transition-all duration-200"
                />
              </form>

              {/* Sort */}
              <div className="relative shrink-0">
                <select
                  value={sortIdx}
                  onChange={(e) => handleSortChange(parseInt(e.target.value))}
                  disabled={loading}
                  className="font-body text-[10px] tracking-[0.15em] uppercase h-9 sm:h-8 pl-3 pr-7 bg-paper2 border border-paper3 focus:border-ink focus:outline-none text-ink3 appearance-none cursor-pointer disabled:opacity-40"
                >
                  {SORT_OPTIONS.map((opt, i) => (
                    <option key={opt.label} value={i}>{opt.label}</option>
                  ))}
                </select>
                <svg
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-ink3 pointer-events-none"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── ACTIVE FILTER CHIPS ────────────────────────────────────── */}
      {showChips && (
        <div className="max-w-7xl mx-auto px-6 pt-4 pb-0 flex flex-wrap items-center gap-2">
          {activeTag !== null && (
            <button
              onClick={() => handleCategoryChange(null)}
              className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase px-3 h-7 bg-ink text-paper hover:bg-ink3 transition-colors"
            >
              {CATEGORY_TABS.find((t) => t.tag === activeTag)?.label}
              <span aria-hidden="true" className="text-sm leading-none ml-0.5">×</span>
            </button>
          )}
          {sortIdx !== 0 && (
            <button
              onClick={() => handleSortChange(0)}
              className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase px-3 h-7 border border-ink3 text-ink3 hover:border-ink hover:text-ink transition-colors"
            >
              {SORT_OPTIONS[sortIdx].label}
              <span aria-hidden="true" className="text-sm leading-none ml-0.5">×</span>
            </button>
          )}
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="inline-flex items-center gap-1.5 font-body text-[10px] tracking-widest uppercase px-3 h-7 border border-ink3 text-ink3 hover:border-ink hover:text-ink transition-colors"
            >
              „{searchQuery}&quot;
              <span aria-hidden="true" className="text-sm leading-none ml-0.5">×</span>
            </button>
          )}
          <button
            onClick={resetFilters}
            className="font-body text-[10px] tracking-widest uppercase text-ink3 hover:text-ink transition-colors underline underline-offset-2"
          >
            Alle zurücksetzen
          </button>
        </div>
      )}

      {/* ── PRODUCT GRID ───────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-10">

        {/* Loading skeleton */}
        {loading && (
          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
            {Array.from({ length: PER_PAGE }).map((_, i) => <SkeletonCard key={i} />)}
          </ul>
        )}

        {/* Empty state */}
        {!loading && displayProducts.length === 0 && (
          <div className="py-28 text-center" style={{ animation: "fadeIn 0.4s ease both" }}>
            <p className="font-heading text-[clamp(2rem,5vw,3.5rem)] text-ink3 mb-4">
              Nichts gefunden
            </p>
            <p className="font-body text-sm text-ink3 mb-8 max-w-sm mx-auto leading-relaxed">
              {searchQuery
                ? `Keine Produkte für „${searchQuery}". Versuche einen anderen Begriff.`
                : "Keine Produkte in dieser Kategorie."}
            </p>
            <button
              onClick={resetFilters}
              className="inline-flex items-center justify-center h-12 px-10 bg-ink text-paper font-body text-xs tracking-widest uppercase hover:bg-ink3 transition-colors"
            >
              Alle Produkte anzeigen
            </button>
          </div>
        )}

        {/* Product cards */}
        {!loading && displayProducts.length > 0 && (
          <>
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10">
              {activeTag === null && sortIdx === 0 && !searchQuery && teeDuoLive && <TeeDuoShopCard key="tee-duo" />}
              {activeTag === null && sortIdx === 0 && !searchQuery && <GiftCardShopCard key="blazed-giftcard" />}
              {displayProducts.map((p, i) => (
                <Fragment key={p.id}>
                  {/* Shipping banner after 8th product */}
                  {i === 8 && <ShippingBanner />}
                  <ShopCard
                    product={p}
                    index={i}
                    isBestseller={i < 3 && activeTag === null && sortIdx === 0 && !searchQuery}
                    countdown={countdown}
                  />
                </Fragment>
              ))}
            </ul>

            {/* Load more */}
            {hasMore && (
              <div className="mt-16 text-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center justify-center h-12 px-12 border border-ink text-ink font-body text-xs tracking-widest uppercase hover:bg-ink hover:text-paper transition-colors disabled:opacity-50"
                >
                  {loadingMore
                    ? "Laden…"
                    : `Mehr laden · ${total - products.length} weitere`}
                </button>
              </div>
            )}

            {/* End of results */}
            {!hasMore && products.length > PER_PAGE && (
              <p className="mt-16 text-center font-body text-xs text-ink3 tracking-widest uppercase">
                Alle {total} Produkte geladen
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}
