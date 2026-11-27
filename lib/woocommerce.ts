// NOTE ON THE FILE NAME: this module used to call the WooCommerce REST API
// directly. Founder OS (Supabase) is now the sole product source of truth —
// backend.blazedoutfitters.com is no longer read from at request time. The
// file/type names ("Woo...") are kept as-is because dozens of components
// import them; renaming would be a large, purely cosmetic diff for no
// behavioural benefit. WooCommerce is still used for *order* creation in
// app/api/checkout/route.ts and the Stripe webhook — that is order
// fulfilment, not the product catalog, and is intentionally out of scope
// for this migration.

export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  regular_price: string;
  sale_price: string;
  /** ISO date string — when an active sale ends. */
  sale_until?: string | null;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  tags: { id: number; name: string; slug: string }[];
  attributes: { id: number; name: string; options: string[] }[];
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  source_type?: "own" | "affiliate";
  affiliate_url?: string | null;
  affiliate_merchant?: string | null;
  affiliate_status?: string | null;
  short_description?: string | null;
  source?: "supabase";
}

export interface WooVariation {
  id: number;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_status: "instock" | "outofstock" | "onbackorder";
  image: { src: string; alt: string } | null;
  attributes: { id: number; name: string; option: string }[];
}

export interface WooProductDetail {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  type: string;
  price: string;
  regular_price: string;
  sale_price: string;
  description: string;
  short_description: string;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  tags: { id: number; name: string; slug: string }[];
  attributes: { id: number; name: string; options: string[]; variation: boolean }[];
  stock_status: "instock" | "outofstock" | "onbackorder";
  variations: number[];
  variationData: WooVariation[];
  source?: "supabase";
}

export interface ProductFilterParams {
  page?: number;
  per_page?: number;
  tag?: string | null;
  orderby?: string;
  order?: string;
  search?: string;
  sourceType?: "own" | "affiliate";
  affiliateStatus?: string;
}

/* ── public functions ────────────────────────────────────────────────── */

import {
  getSupabaseProducts,
  getSupabaseProductsPaged,
  getSupabaseProductsBySlugs,
  getSupabaseProductBySlug,
} from "./supabase";

export async function getProducts(): Promise<WooProduct[]> {
  return getSupabaseProducts();
}

export async function getAllProducts(): Promise<WooProduct[]> {
  return getSupabaseProducts();
}

export async function getProductsFiltered(
  params: ProductFilterParams = {}
): Promise<{ products: WooProduct[]; total: number }> {
  return getSupabaseProductsPaged(params);
}

export async function getMemberDeals(): Promise<WooProduct[]> {
  const { products } = await getSupabaseProductsPaged({
    sourceType: "affiliate",
    affiliateStatus: "active",
    per_page: 100,
    page: 1,
    orderby: "date",
    order: "desc",
  });
  return products;
}

export async function getProductsByTag(slug: string): Promise<WooProduct[]> {
  const { products } = await getSupabaseProductsPaged({ tag: slug, per_page: 100, page: 1 });
  return products;
}

export async function getProductsBySlugs(slugs: string[]): Promise<WooProduct[]> {
  return getSupabaseProductsBySlugs(slugs);
}

export async function getProductVariations(_productId: number): Promise<WooVariation[]> {
  // Variations are already included in getProductBySlug()'s variationData —
  // this standalone lookup by numeric id has no direct Supabase equivalent
  // (Founder OS keys variants by product UUID, not the derived numeric id)
  // and had no callers left once WooCommerce fetching was removed.
  return [];
}

export async function getProductBySlug(slug: string): Promise<WooProductDetail | null> {
  return getSupabaseProductBySlug(slug);
}

export async function getProductsByCategory(_categorySlug: string): Promise<WooProduct[]> {
  // Founder OS products don't carry WooCommerce category taxonomy (only
  // product_type_id + tags); category-slug lookups have no callers in the
  // app today. Kept as a no-op for API compatibility rather than removed.
  return [];
}

/**
 * Products currently on sale for the "Platz für Neues" campaign —
 * used by /sale and the homepage promo banner.
 */
export async function getSaleProducts(): Promise<WooProduct[]> {
  const products = await getSupabaseProducts({ tagSlug: "ss2026" }).catch(() => [] as WooProduct[]);
  // Only show products with a currently active, positive discount.
  return products.filter(
    (p) => p.sale_price !== "" && Number(p.sale_price) > 0 && Number(p.sale_price) < Number(p.regular_price)
  );
}

/** Highest active discount % across current sale products — feeds "bis zu X%" copy. */
export function maxDiscountPercent(products: WooProduct[]): number {
  let max = 0;
  for (const p of products) {
    if (!p.sale_price) continue;
    const reg = Number(p.regular_price);
    const sale = Number(p.sale_price);
    if (!reg || !sale || sale >= reg) continue;
    const pct = Math.round(((reg - sale) / reg) * 100);
    if (pct > max) max = pct;
  }
  return max;
}
