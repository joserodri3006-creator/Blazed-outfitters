export interface WooProduct {
  id: number;
  name: string;
  price: string;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  stock_status: "instock" | "outofstock" | "onbackorder";
}

function getAuthHeaders(): { Authorization: string } | null {
  const url = process.env.WOOCOMMERCE_URL;
  const key = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;
  if (!url || !key || !secret) return null;
  return { Authorization: `Basic ${btoa(`${key}:${secret}`)}` };
}

function getBaseUrl(): string {
  return `${process.env.WOOCOMMERCE_URL}/wp-json/wc/v3/products`;
}

function mapProducts(data: {
  id: number;
  name: string;
  price: string;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  stock_status: string;
}[]): WooProduct[] {
  return data.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    images: p.images,
    categories: p.categories,
    stock_status: p.stock_status as WooProduct["stock_status"],
  }));
}

export async function getProducts(): Promise<WooProduct[]> {
  const headers = getAuthHeaders();
  if (!headers) {
    console.warn("WooCommerce env vars not set — returning empty product list");
    return [];
  }

  const res = await fetch(`${getBaseUrl()}?per_page=8`, {
    headers,
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`WooCommerce API responded with ${res.status}`);
  return mapProducts(await res.json());
}

export async function getProductsByTag(slug: string): Promise<WooProduct[]> {
  const headers = getAuthHeaders();
  if (!headers) return [];

  // WooCommerce products endpoint requires a numeric tag ID, not a slug.
  // Resolve slug → ID first via the tags endpoint.
  const tagRes = await fetch(
    `${process.env.WOOCOMMERCE_URL}/wp-json/wc/v3/products/tags?slug=${encodeURIComponent(slug)}`,
    { headers, cache: "no-store" }
  );
  if (!tagRes.ok) return [];
  const tagData: { id: number }[] = await tagRes.json();
  const tagId = tagData[0]?.id;
  if (!tagId) return [];

  const res = await fetch(
    `${getBaseUrl()}?tag=${tagId}&per_page=100`,
    { headers, cache: "no-store" }
  );

  if (!res.ok) throw new Error(`WooCommerce API responded with ${res.status}`);
  return mapProducts(await res.json());
}

export async function getProductsByCategory(categorySlug: string): Promise<WooProduct[]> {
  const headers = getAuthHeaders();
  if (!headers) return [];

  const res = await fetch(
    `${getBaseUrl()}?category=${encodeURIComponent(categorySlug)}&per_page=8`,
    { headers, cache: "no-store" }
  );

  if (!res.ok) throw new Error(`WooCommerce API responded with ${res.status}`);
  return mapProducts(await res.json());
}
