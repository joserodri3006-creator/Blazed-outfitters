export async function GET() {
  const url = process.env.WOOCOMMERCE_URL;
  const key = process.env.WOOCOMMERCE_KEY;
  const secret = process.env.WOOCOMMERCE_SECRET;

  if (!url || !key || !secret) {
    return Response.json(
      { error: "WooCommerce env vars not set" },
      { status: 500 }
    );
  }

  const endpoint = `${url}/wp-json/wc/v3/products/tags?per_page=100`;
  const headers = {
    Authorization: `Basic ${btoa(`${key}:${secret}`)}`,
  };

  const res = await fetch(endpoint, { headers, cache: "no-store" });

  if (!res.ok) {
    return Response.json(
      { error: `WooCommerce API responded with ${res.status}` },
      { status: res.status }
    );
  }

  const tags = await res.json();
  console.log("WooCommerce tags:", JSON.stringify(tags, null, 2));

  return Response.json(tags);
}
