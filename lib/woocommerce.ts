export interface WooProduct {
  id: number;
  name: string;
  price: string;
  images: { src: string; alt: string }[];
  categories: { id: number; name: string; slug: string }[];
  stock_status: "instock" | "outofstock" | "onbackorder";
}

export async function getProducts(): Promise<WooProduct[]> {
  const url = process.env.WOOCOMMERCE_URL;
  const key = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;

  if (!url || !key || !secret) {
    console.warn("WooCommerce env vars not set — returning empty product list");
    return [];
  }

  const auth = btoa(`${key}:${secret}`);

  const res = await fetch(`${url}/wp-json/wc/v3/products`, {
    headers: {
      Authorization: `Basic ${auth}`,
    },
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`WooCommerce API responded with ${res.status}`);
  }

  const data: {
    id: number;
    name: string;
    price: string;
    images: { src: string; alt: string }[];
    categories: { id: number; name: string; slug: string }[];
    stock_status: string;
  }[] = await res.json();

  return data.map((p) => ({
    id: p.id,
    name: p.name,
    price: p.price,
    images: p.images,
    categories: p.categories,
    stock_status: p.stock_status as WooProduct["stock_status"],
  }));
}
