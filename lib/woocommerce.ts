export interface WooProduct {
  id: number;
  name: string;
  slug: string;
  price: string;
  regular_price: string;
  sale_price: string;
  /** ISO date string — when an active sale ends. Only set for Supabase (Founder OS) products. */
  sale_until?: string | null;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  tags: { id: number; name: string; slug: string }[];
  attributes: { id: number; name: string; options: string[] }[];
  stock_status: "instock" | "outofstock" | "onbackorder";
  stock_quantity: number | null;
  source?: "supabase"; // undefined = WooCommerce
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
  source?: "supabase"; // undefined = WooCommerce
}

export interface ProductFilterParams {
  page?: number;
  per_page?: number;
  tag?: string | null;
  orderby?: string;
  order?: string;
  search?: string;
}

/* ── private helpers ─────────────────────────────────────────────────── */

function getAuthHeaders(): { Authorization: string } | null {
  const url = process.env.WOOCOMMERCE_URL?.trim();
  const key = process.env.WOOCOMMERCE_KEY?.trim();
  const secret = process.env.WOOCOMMERCE_SECRET?.trim();
  if (!url || !key || !secret) return null;
  return { Authorization: `Basic ${btoa(`${key}:${secret}`)}` };
}

function getBaseUrl(): string {
  return `${process.env.WOOCOMMERCE_URL?.trim()}/wp-json/wc/v3/products`;
}

async function resolveTagId(
  slug: string,
  headers: { Authorization: string }
): Promise<number | null> {
  const res = await fetch(
    `${process.env.WOOCOMMERCE_URL}/wp-json/wc/v3/products/tags?slug=${encodeURIComponent(slug)}`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) return null;
  const data: { id: number }[] = await res.json();
  return data[0]?.id ?? null;
}

function mapProducts(data: {
  id: number;
  name: string;
  slug: string;
  price: string;
  regular_price?: string;
  sale_price?: string;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  tags?: { id: number; name: string; slug: string }[];
  attributes?: { id: number; name: string; options?: string[] }[];
  stock_status: string;
  stock_quantity?: number | null;
}[]): WooProduct[] {
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: p.price,
    regular_price: p.regular_price ?? "",
    sale_price: p.sale_price ?? "",
    images: p.images,
    categories: p.categories,
    tags: p.tags ?? [],
    attributes: (p.attributes ?? []).map((a) => ({
      id: a.id,
      name: a.name,
      options: a.options ?? [],
    })),
    stock_status: p.stock_status as WooProduct["stock_status"],
    stock_quantity: p.stock_quantity ?? null,
  }));
}

/* ── public functions ────────────────────────────────────────────────── */

import { getSupabaseProducts, getSupabaseProductBySlug } from "./supabase";

export async function getProducts(): Promise<WooProduct[]> {
  const [sbProducts, wcProducts] = await Promise.all([
    getSupabaseProducts().catch(() => [] as WooProduct[]),
    (async () => {
      const headers = getAuthHeaders();
      if (!headers) {
        console.warn("WooCommerce env vars not set — returning empty product list");
        return [] as WooProduct[];
      }
      const res = await fetch(`${getBaseUrl()}?status=publish&per_page=8`, {
        headers, cache: "no-store",
      });
      if (!res.ok) { console.error(`WooCommerce getProducts: ${res.status}`); return [] as WooProduct[]; }
      return mapProducts(await res.json());
    })(),
  ]);
  // Supabase (featured) products appear first
  return [...sbProducts, ...wcProducts];
}

export async function getAllProducts(): Promise<WooProduct[]> {
  const [sbProducts, wcProducts] = await Promise.all([
    getSupabaseProducts().catch(() => [] as WooProduct[]),
    (async () => {
      const headers = getAuthHeaders();
      if (!headers) return [] as WooProduct[];
      const res = await fetch(`${getBaseUrl()}?status=publish&per_page=100`, {
        headers, cache: "no-store",
      });
      if (!res.ok) return [] as WooProduct[];
      return mapProducts(await res.json());
    })(),
  ]);
  return [...sbProducts, ...wcProducts];
}

export async function getProductsFiltered(
  params: ProductFilterParams = {}
): Promise<{ products: WooProduct[]; total: number }> {
  const page = params.page ?? 1;

  // Always fetch all matching Supabase products (small set, filter in memory)
  const sbProducts = await getSupabaseProducts({
    tagSlug: params.tag ?? null,
    search:  params.search,
  }).catch(() => [] as WooProduct[]);

  const headers = getAuthHeaders();
  if (!headers) {
    return { products: sbProducts, total: sbProducts.length };
  }

  const qs = new URLSearchParams({
    status:   "publish",
    per_page: String(params.per_page ?? 12),
    page:     String(page),
  });
  if (params.orderby) qs.set("orderby", params.orderby);
  if (params.order)   qs.set("order",   params.order);
  if (params.search)  qs.set("search",  params.search);

  if (params.tag) {
    const tagId = await resolveTagId(params.tag, headers);
    // No WooCommerce tag match — still return Supabase results
    if (!tagId) return { products: sbProducts, total: sbProducts.length };
    qs.set("tag", String(tagId));
  }

  const res = await fetch(`${getBaseUrl()}?${qs}`, { headers, cache: "no-store" });
  if (!res.ok) {
    console.error(`WooCommerce getProductsFiltered: ${res.status}`);
    return { products: sbProducts, total: sbProducts.length };
  }

  const wcTotal    = parseInt(res.headers.get("X-WP-Total") ?? "0", 10);
  const wcProducts = mapProducts(await res.json());

  // Supabase products prepend on page 1 only (already seen on subsequent pages)
  const products = page === 1 ? [...sbProducts, ...wcProducts] : wcProducts;
  return { products, total: wcTotal + sbProducts.length };
}

export async function getProductsByTag(slug: string): Promise<WooProduct[]> {
  const headers = getAuthHeaders();
  if (!headers) return [];

  const tagId = await resolveTagId(slug, headers);
  if (!tagId) return [];

  const res = await fetch(
    `${getBaseUrl()}?status=publish&tag=${tagId}&per_page=100`,
    { headers, cache: "no-store" }
  );

  if (!res.ok) { console.error(`WooCommerce getProductsByTag: ${res.status}`); return []; }
  return mapProducts(await res.json());
}

export async function getProductVariations(productId: number): Promise<WooVariation[]> {
  const headers = getAuthHeaders();
  if (!headers) return [];

  const res = await fetch(
    `${getBaseUrl()}/${productId}/variations?per_page=100`,
    { headers, cache: "no-store" }
  );
  if (!res.ok) return [];

  const data: {
    id: number;
    price: string;
    regular_price: string;
    sale_price: string;
    stock_status: string;
    image: { src: string; alt: string } | null;
    attributes: { id: number; name: string; option: string }[];
  }[] = await res.json();

  return data.map((v) => ({
    id: v.id,
    price: v.price,
    regular_price: v.regular_price,
    sale_price: v.sale_price,
    stock_status: v.stock_status as WooVariation["stock_status"],
    image: v.image ?? null,
    attributes: v.attributes,
  }));
}

export async function getProductBySlug(slug: string): Promise<WooProductDetail | null> {
  const headers = getAuthHeaders();

  // Try WooCommerce first
  if (headers) {
    const res = await fetch(
      `${getBaseUrl()}?status=publish&slug=${encodeURIComponent(slug)}&per_page=1`,
      { headers, cache: "no-store" }
    );

    if (res.ok) {
      const data: {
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
        stock_status: string;
        variations: number[];
      }[] = await res.json();

      const p = data[0];
      if (p) {
        const variationData = p.type === "variable" ? await getProductVariations(p.id) : [];
        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          permalink: p.permalink,
          type: p.type,
          price: p.price,
          regular_price: p.regular_price,
          sale_price: p.sale_price,
          description: p.description,
          short_description: p.short_description,
          images: p.images,
          categories: p.categories,
          tags: p.tags,
          attributes: p.attributes,
          stock_status: p.stock_status as WooProductDetail["stock_status"],
          variations: p.variations,
          variationData,
        };
      }
    }
  }

  // Fallback: try Supabase (Founder OS)
  return getSupabaseProductBySlug(slug);
}

export async function getProductsByCategory(categorySlug: string): Promise<WooProduct[]> {
  const headers = getAuthHeaders();
  if (!headers) return [];

  const res = await fetch(`${getBaseUrl()}?status=publish&category=${encodeURIComponent(categorySlug)}&per_page=8`, {
    headers, cache: "no-store",
  });

  if (!res.ok) { console.error(`WooCommerce getProductsByCategory: ${res.status}`); return []; }
  return mapProducts(await res.json());
}

/**
 * Founder OS ("SS2026") products currently on sale for the "Platz für Neues"
 * campaign — used by /sale and the homepage promo banner.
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
