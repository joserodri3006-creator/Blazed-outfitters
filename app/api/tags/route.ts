export async function GET() {
  const url = process.env.WOOCOMMERCE_URL?.trim();
  const key = process.env.WOOCOMMERCE_KEY?.trim();
  const secret = process.env.WOOCOMMERCE_SECRET?.trim();

  if (!url || !key || !secret) return Response.json([], { status: 200 });

  try {
    const res = await fetch(`${url}/wp-json/wc/v3/products/tags?per_page=100`, {
      headers: { Authorization: `Basic ${btoa(`${key}:${secret}`)}` },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`WooCommerce tags: ${res.status}`);
      return Response.json([], { status: 200 });
    }
    return Response.json(await res.json());
  } catch (err) {
    console.error("WooCommerce tags fetch failed:", err);
    return Response.json([], { status: 200 });
  }
}
