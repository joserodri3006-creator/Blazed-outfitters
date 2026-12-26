import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import fallbackCatalog from "./catalog-fallback.json";
import type { WooProduct, WooProductDetail, WooVariation } from "./woocommerce";

const VENTURE = "blazed_outfitters";
// Product rendering must not wait on a degraded database connection.
const SUPABASE_FETCH_TIMEOUT_MS = 2500;
const SUPABASE_CIRCUIT_OPEN_MS = 60_000;
let supabaseCircuitOpenUntil = 0;

function markSupabaseUnavailable() {
  supabaseCircuitOpenUntil = Date.now() + SUPABASE_CIRCUIT_OPEN_MS;
}

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SUPABASE_FETCH_TIMEOUT_MS);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function keyMatchesProject(url: string, key: string): boolean {
  const expectedRef = new URL(url).hostname.split(".")[0];
  const payload = key.split(".")[1];
  if (!payload) return true;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { ref?: string };
    if (decoded.ref && decoded.ref !== expectedRef) {
      console.error(`Supabase URL/key project mismatch (${expectedRef} vs ${decoded.ref}); using catalog fallback.`);
      return false;
    }
  } catch {
    // Let Supabase return the normal auth error for malformed keys.
  }
  return true;
}

function getClient() {
  if (Date.now() < supabaseCircuitOpenUntil) return null;
  const url = process.env.SUPABASE_URL;
  // Server-only reads: prefer the service-role key (same pattern as the
  // Stripe webhook / cart-abandon routes) so tag joins work regardless of
  // anon RLS policies. product_tags / product_tag_map have RLS enabled but
  // no anon SELECT policy, which silently strips tags (incl. "SS2026")
  // from every product and breaks the /sale page's tag filter. Falls back
  // to the anon key so local/dev setups without the service key still work
  // for the base products table (which does have an anon policy).
  const key = process.env.SUPABASE_SERVICE_KEY
    ?? process.env.SUPABASE_SERVICE_ROLE_KEY
    ?? process.env.SUPABASE_ANON_KEY
    ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  if (!keyMatchesProject(url, key)) {
    markSupabaseUnavailable();
    return null;
  }
  return createClient(url, key, { auth: { persistSession: false }, global: { fetch: fetchWithTimeout } });
}

/* ── Internal Supabase shapes ─────────────────────────────────────── */

interface SBProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  compare_at_price: number | null;
  sale_price: number | null;
  sale_from: string | null;
  sale_until: string | null;
  short_description: string | null;
  description: string | null;
  is_featured: boolean;
  source_type?: "own" | "affiliate" | null;
  affiliate_url?: string | null;
  affiliate_merchant?: string | null;
  affiliate_status?: string | null;
  created_at: string;
  images: { url?: string | null; storage_path?: string | null; alt?: string; sort_order: number }[] | null;
  tags?: { tag: { name: string } | null }[];
}

interface SBVariant {
  id: string;
  sku: string;
  price: number;
  compare_at_price: number | null;
  stock_quantity: number;
  option_values: Record<string, string>;
  is_active: boolean;
}

interface SBVariantOption {
  id: string;
  name: string;
  values: string[];
  sort_order: number;
}

/* ── Helpers ──────────────────────────────────────────────────────── */

const FALLBACK_PRODUCTS = fallbackCatalog as unknown as WooProduct[];

function getFallbackProducts(opts?: { tagSlug?: string | null; search?: string }): WooProduct[] {
  const tag = opts?.tagSlug?.toLowerCase();
  const search = opts?.search?.toLowerCase();
  return FALLBACK_PRODUCTS.filter((product) => {
    if (tag && !product.tags.some((item) => item.slug.toLowerCase() === tag || item.name.toLowerCase().replace(/\s+/g, "-") === tag)) return false;
    if (search && !`${product.name} ${product.short_description ?? ""}`.toLowerCase().includes(search)) return false;
    return true;
  });
}

function fallbackDetail(slug: string): WooProductDetail | null {
  const product = FALLBACK_PRODUCTS.find((item) => item.slug === slug);
  if (!product) return null;
  return {
    ...product,
    permalink: `https://blazedoutfitters.com/shop/${product.slug}`,
    type: product.attributes.length > 0 ? "variable" : "simple",
    description: product.short_description ?? "",
    short_description: product.short_description ?? "",
    attributes: product.attributes.map((attribute) => ({ ...attribute, variation: true })),
    variations: [],
    variationData: [],
    source: "supabase",
  };
}

function fallbackPaged(opts: {
  page?: number;
  per_page?: number;
  tag?: string | null;
  search?: string;
}): { products: WooProduct[]; total: number } {
  const all = getFallbackProducts({ tagSlug: opts.tag, search: opts.search });
  const page = Math.max(1, opts.page ?? 1);
  const perPage = Math.max(1, opts.per_page ?? 12);
  const from = (page - 1) * perPage;
  return { products: all.slice(from, from + perPage), total: all.length };
}

function effectivePrice(p: Pick<SBProduct, "price" | "sale_price" | "compare_at_price" | "sale_from" | "sale_until">) {
  const now = new Date();
  const active =
    p.sale_price != null &&
    (!p.sale_from  || new Date(p.sale_from)  <= now) &&
    (!p.sale_until || new Date(p.sale_until) >= now);
  return {
    current: active ? p.sale_price! : p.price,
    regular: p.price,
    sale:    active ? String(p.sale_price!) : "",
    isActive: active,
  };
}

// Stable numeric ID from UUID (for WooProduct.id compat)
function uuidToId(uuid: string): number {
  return parseInt(uuid.replace(/-/g, "").slice(0, 8), 16);
}

function sortedImages(images: SBProduct["images"]) {
  return (images ?? []).sort((a, b) => a.sort_order - b.sort_order);
}

function resolveImageSrc(img: NonNullable<SBProduct["images"]>[number]): string {
  // Extract storage_path either directly or from the stored URL
  let storagePath = img.storage_path ?? null;

  if (!storagePath && img.url) {
    const match = img.url.match(/\/product-images\/(.+)$/);
    if (match) storagePath = match[1];
  }

  if (storagePath) {
    return `/api/sb-image?path=${encodeURIComponent(storagePath)}`;
  }

  return img.url ?? "";
}

function tagsToWooTags(tags: SBProduct["tags"]) {
  return (tags ?? []).filter(t => t.tag).map((t, i) => ({
    id:   i,
    name: t.tag!.name,
    slug: t.tag!.name.toLowerCase().replace(/\s+/g, "-"),
  }));
}

function toWooProduct(p: SBProduct, stockQty?: number | null): WooProduct {
  const px = effectivePrice(p);
  return {
    id:            uuidToId(p.id),
    name:          p.name,
    slug:          p.slug,
    price:         String(px.current),
    regular_price: String(px.regular),
    sale_price:    px.sale,
    sale_until:    px.isActive ? p.sale_until : null,
    images:        sortedImages(p.images).map(img => ({ src: resolveImageSrc(img), alt: img.alt ?? p.name })).filter(img => img.src),
    categories:    [],
    tags:          tagsToWooTags(p.tags),
    attributes:    [],
    stock_status:  "instock",
    stock_quantity: stockQty ?? null,
    source_type:   p.source_type ?? "own",
    affiliate_url: p.affiliate_url ?? null,
    affiliate_merchant: p.affiliate_merchant ?? null,
    affiliate_status: p.affiliate_status ?? null,
    short_description: p.short_description ?? null,
    source:        "supabase",
  };
}

const PRODUCT_LIST_SELECT = `
  id, name, slug, sku, price, compare_at_price, sale_price,
  sale_from, sale_until, short_description, images, is_featured, created_at,
  source_type, affiliate_url, affiliate_merchant, affiliate_status,
  tags:product_tag_map(tag:product_tags(name))
`;

const PRODUCT_CARD_SELECT = `
  id, name, slug, price, compare_at_price, sale_price,
  sale_from, sale_until, short_description, images, is_featured, created_at,
  source_type, affiliate_url, affiliate_merchant, affiliate_status
`;

async function attachStock(
  client: ReturnType<typeof getClient> & {},
  products: SBProduct[]
): Promise<Map<string, number>> {
  const stockByProduct = new Map<string, number>();
  if (products.length === 0 || !client) return stockByProduct;
  try {
    const { data: variantRows } = await client
      .from("product_variants")
      .select("product_id, stock_quantity")
      .in("product_id", products.map(p => p.id))
      .eq("is_active", true);
    for (const v of (variantRows ?? []) as { product_id: string; stock_quantity: number }[]) {
      stockByProduct.set(v.product_id, (stockByProduct.get(v.product_id) ?? 0) + (v.stock_quantity ?? 0));
    }
  } catch (error) {
    // Stock is enrichment, not a reason to hide the whole catalog.
    console.warn("Supabase stock enrichment unavailable; rendering products without live stock:", error instanceof Error ? error.message : error);
  }
  return stockByProduct;
}

/** Resolves a tag slug (as used in URLs/filters, e.g. "t-shirt") back to the
 * matching product_tags row names for this venture — tag names aren't always
 * already-slugified (e.g. "SS2026" name vs "ss2026" slug), so this compares
 * the same slugified form the rest of the codebase derives at read time. */
async function resolveTagProductIds(
  client: ReturnType<typeof getClient> & {},
  tagSlug: string
): Promise<string[]> {
  if (!client) return [];
  const { data: tags } = await client
    .from("product_tags")
    .select("id, name")
    .eq("venture", VENTURE);
  const slug = tagSlug.toLowerCase();
  const matchingTagIds = (tags ?? [])
    .filter((t: { name: string }) => t.name.toLowerCase().replace(/\s+/g, "-") === slug)
    .map((t: { id: string }) => t.id);
  if (matchingTagIds.length === 0) return [];

  const { data: maps } = await client
    .from("product_tag_map")
    .select("product_id")
    .in("tag_id", matchingTagIds);
  return [...new Set((maps ?? []).map((m: { product_id: string }) => m.product_id))];
}

/* ── Public API ───────────────────────────────────────────────────── */

export async function getSupabaseProducts(opts?: {
  tagSlug?: string | null;
  search?: string;
}): Promise<WooProduct[]> {
  const client = getClient();
  if (!client) return getFallbackProducts(opts);

  const query = client
    .from("products")
    .select(PRODUCT_LIST_SELECT)
    .eq("venture", VENTURE)
    .eq("status", "active")
    .or("source_type.is.null,source_type.eq.own")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  let data: unknown[] | null = null;
  let error: { message?: string } | null = null;
  try {
    const result = await query;
    data = result.data as unknown[] | null;
    error = result.error;
  } catch (caught) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProducts timed out; using catalog fallback:", caught instanceof Error ? caught.message : caught);
    return getFallbackProducts(opts);
  }

  if (error || !data) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProducts; using catalog fallback:", error?.message);
    return getFallbackProducts(opts);
  }

  let products = data as unknown as SBProduct[];

  if (opts?.tagSlug) {
    const slug = opts.tagSlug.toLowerCase();
    products = products.filter(p =>
      p.tags?.some(t =>
        t.tag?.name.toLowerCase().replace(/\s+/g, "-") === slug
      )
    );
  }

  if (opts?.search) {
    const q = opts.search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.short_description ?? "").toLowerCase().includes(q)
    );
  }

  const stockByProduct = await attachStock(client, products);
  return products.map(p => toWooProduct(p, stockByProduct.get(p.id) ?? null));
}

/** Batch product-card lookup for campaign/homepage sections. */
export async function getSupabaseProductsBySlugs(slugs: string[]): Promise<WooProduct[]> {
  const client = getClient();
  if (!client || slugs.length === 0) return getFallbackProducts().filter((product) => slugs.includes(product.slug));

  let data: unknown[] | null = null;
  let error: { message?: string } | null = null;
  try {
    const result = await client
      .from("products")
      .select(PRODUCT_CARD_SELECT)
      .eq("venture", VENTURE)
      .eq("status", "active")
      .or("source_type.is.null,source_type.eq.own")
      .in("slug", slugs);
    data = result.data as unknown[] | null;
    error = result.error;
  } catch (caught) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProductsBySlugs timed out; using catalog fallback:", caught instanceof Error ? caught.message : caught);
    return getFallbackProducts().filter((product) => slugs.includes(product.slug));
  }

  if (error || !data) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProductsBySlugs; using catalog fallback:", error?.message);
    return getFallbackProducts().filter((product) => slugs.includes(product.slug));
  }

  const products = data as unknown as SBProduct[];
  const stockByProduct = await attachStock(client, products);
  const bySlug = new Map(products.map(p => [p.slug, toWooProduct(p, stockByProduct.get(p.id) ?? null)]));
  return slugs.flatMap(slug => {
    const product = bySlug.get(slug);
    return product ? [product] : [];
  });
}

/** Sorted + paginated product listing — replaces the WooCommerce-backed half
 * of getProductsFiltered() now that Founder OS is the sole product source. */
export async function getSupabaseProductsPaged(opts: {
  page?: number;
  per_page?: number;
  tag?: string | null;
  orderby?: string;
  order?: string;
  search?: string;
  sourceType?: "own" | "affiliate";
  affiliateStatus?: string;
}): Promise<{ products: WooProduct[]; total: number }> {
  const client = getClient();
  if (!client) return fallbackPaged(opts);

  const page = opts.page ?? 1;
  const perPage = opts.per_page ?? 12;

  let productIdFilter: string[] | null = null;
  if (opts.tag) {
    try {
      productIdFilter = await resolveTagProductIds(client, opts.tag);
    } catch (error) {
      console.warn("Supabase tag lookup unavailable; using catalog fallback:", error instanceof Error ? error.message : error);
      return fallbackPaged(opts);
    }
    if (productIdFilter.length === 0) return { products: [], total: 0 };
  }

  let query = client
    .from("products")
    .select(PRODUCT_LIST_SELECT, { count: "exact" })
    .eq("venture", VENTURE)
    .eq("status", "active");

  if (opts.sourceType === "affiliate") {
    query = query.eq("source_type", "affiliate");
    if (opts.affiliateStatus) query = query.eq("affiliate_status", opts.affiliateStatus);
  } else {
    // Affiliate products belong to Member Deals, never the regular shop.
    query = query.or("source_type.is.null,source_type.eq.own");
  }

  if (productIdFilter) query = query.in("id", productIdFilter);
  if (opts.search) query = query.ilike("name", `%${opts.search}%`);

  const orderby = opts.orderby ?? "popularity";
  const ascending = opts.order === "asc";
  if (orderby === "price") {
    query = query.order("price", { ascending });
  } else if (orderby === "date") {
    query = query.order("created_at", { ascending });
  } else {
    // "popularity" (default) — no real popularity metric here; featured-first
    // then newest mirrors the previous WooCommerce-era default ordering closely
    // enough for a storefront listing.
    query = query.order("is_featured", { ascending: false }).order("created_at", { ascending: false });
  }

  const from = (page - 1) * perPage;
  const to = from + perPage - 1;
  query = query.range(from, to);

  let data: unknown[] | null = null;
  let error: { message?: string } | null = null;
  let count: number | null = null;
  try {
    const result = await query;
    data = result.data as unknown[] | null;
    error = result.error;
    count = result.count;
  } catch (caught) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProductsPaged timed out; using catalog fallback:", caught instanceof Error ? caught.message : caught);
    return fallbackPaged(opts);
  }
  if (error || !data) {
    markSupabaseUnavailable();
    console.error("Supabase getSupabaseProductsPaged; using catalog fallback:", error?.message);
    return fallbackPaged(opts);
  }

  const products = data as unknown as SBProduct[];
  const stockByProduct = await attachStock(client, products);
  return {
    products: products.map(p => toWooProduct(p, stockByProduct.get(p.id) ?? null)),
    total: count ?? products.length,
  };
}

export async function fetchSupabaseProductBySlug(slug: string): Promise<WooProductDetail | null> {
  const client = getClient();
  if (!client) return fallbackDetail(slug);

  let raw: unknown = null;
  let error: { message?: string } | null = null;
  try {
    const result = await client
      .from("products")
      .select("*")
      .eq("venture", VENTURE)
      .eq("slug", slug)
      .eq("status", "active")
      .or("source_type.is.null,source_type.eq.own")
      .maybeSingle();
    raw = result.data;
    error = result.error;
  } catch (caught) {
    markSupabaseUnavailable();
    console.error("Supabase product detail timed out; using catalog fallback:", caught instanceof Error ? caught.message : caught);
    return fallbackDetail(slug);
  }

  if (error) return fallbackDetail(slug);
  // Ein sauberer Nicht-Treffer bedeutet: Das Produkt ist nicht öffentlich
  // aktiv. Nur echte Datenbankfehler dürfen auf den Notfallkatalog fallen.
  if (!raw) return null;

  const p = raw as unknown as SBProduct & { description: string | null };

  const [{ data: variantRows }, { data: optionRows }, { data: tagRows }] = await Promise.all([
    client.from("product_variants")
      .select("*")
      .eq("product_id", p.id)
      .eq("is_active", true),
    client.from("product_variant_options")
      .select("*")
      .eq("product_id", p.id)
      .order("sort_order"),
    client.from("product_tag_map")
      .select("tag:product_tags(name)")
      .eq("product_id", p.id),
  ]);

  const variants = (variantRows ?? []) as unknown as SBVariant[];
  const options  = (optionRows  ?? []) as unknown as SBVariantOption[];
  const tagMaps  = (tagRows     ?? []) as unknown as { tag: { name: string } | null }[];

  const px     = effectivePrice(p);
  const images = sortedImages(p.images).map(img => ({ src: resolveImageSrc(img), alt: img.alt ?? p.name })).filter(img => img.src);

  const variationData: WooVariation[] = variants.map(v => ({
    id:            uuidToId(v.id),
    price:         String(v.price),
    regular_price: String(v.price),
    sale_price:    "",
    stock_status:  v.stock_quantity > 0 ? "instock" : "outofstock",
    image:         null,
    attributes:    Object.entries(v.option_values).map(([name, option], i) => ({ id: i, name, option })),
  }));

  const attributes = options.map((opt, i) => ({
    id:        i,
    name:      opt.name,
    options:   opt.values,
    variation: true,
  }));

  const tags = tagMaps
    .filter(t => t.tag)
    .map((t, i) => ({ id: i, name: t.tag!.name, slug: t.tag!.name.toLowerCase().replace(/\s+/g, "-") }));

  return {
    id:                uuidToId(p.id),
    name:              p.name,
    slug:              p.slug,
    permalink:         `https://blazedoutfitters.com/shop/${p.slug}`,
    type:              variants.length > 0 ? "variable" : "simple",
    price:             String(px.current),
    regular_price:     String(px.regular),
    sale_price:        px.sale,
    description:       p.description ?? "",
    short_description: (p as unknown as { short_description: string | null }).short_description ?? "",
    images,
    categories:        [],
    tags,
    attributes,
    stock_status:      "instock",
    variations:        variants.map(v => uuidToId(v.id)),
    variationData,
    source:            "supabase",
  };
}

const getCachedSupabaseProductBySlug = unstable_cache(
  fetchSupabaseProductBySlug,
  ["blazed-product-detail"],
  { revalidate: 300 }
);

// Do not let a temporary Supabase outage cache a product as permanently missing.
// A null cache result is retried against the live source immediately.
export async function getSupabaseProductBySlug(slug: string): Promise<WooProductDetail | null> {
  const cached = await getCachedSupabaseProductBySlug(slug);
  return cached ?? fetchSupabaseProductBySlug(slug);
}
