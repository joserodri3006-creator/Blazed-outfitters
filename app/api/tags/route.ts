export async function GET() {
  const url = process.env.WOOCOMMERCE_URL;
  const key = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;

  if (!url || !key || !secret) {
    return Response.json({ error: "WooCommerce env vars not set" }, { status: 500 });
  }

  const res = await fetch(`${url}/wp-json/wc/v3/products/tags?per_page=100`, {
    headers: { Authorization: `Basic ${btoa(`${key}:${secret}`)}` },
    cache: "no-store",
  });

  const data = await res.json();
  console.log("WooCommerce tags:", JSON.stringify(data, null, 2));

  return Response.json(data, { status: res.status });
}
