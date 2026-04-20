export async function GET() {
  const url = process.env.WOOCOMMERCE_URL?.trim();
  const key = process.env.WOOCOMMERCE_KEY?.trim();
  const secret = process.env.WOOCOMMERCE_SECRET?.trim();

  const info: Record<string, unknown> = {
    url_set: !!url,
    key_set: !!key,
    secret_set: !!secret,
    url_value: url ?? "(not set)",
  };

  if (!url || !key || !secret) {
    return Response.json({ ...info, error: "env vars missing" }, { status: 200 });
  }

  const testUrl = `${url}/wp-json/wc/v3/products?status=publish&per_page=1&page=1`;
  info.test_url = testUrl;

  try {
    const res = await fetch(testUrl, {
      headers: { Authorization: `Basic ${btoa(`${key}:${secret}`)}` },
      cache: "no-store",
    });

    info.status = res.status;
    info.ok = res.ok;
    info.x_wp_total = res.headers.get("X-WP-Total");
    info.content_type = res.headers.get("content-type");

    const body = await res.text();
    info.body_preview = body.slice(0, 500);
  } catch (err) {
    info.fetch_error = String(err);
    if (err instanceof Error) {
      info.error_message = err.message;
      info.error_cause = String((err as NodeJS.ErrnoException & { cause?: unknown }).cause ?? "");
    }
  }

  return Response.json(info, { status: 200 });
}
