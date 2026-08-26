/**
 * Server-side stock guard for Founder OS (Supabase) products.
 *
 * WooCommerce manages its own stock; this module only covers products
 * sourced from Supabase (source: "supabase"), where Blazed Outfitters
 * tracks per-size inventory in `product_variants.stock_quantity`.
 *
 * Used by:
 *  - /api/checkout       → pre-payment availability check (don't charge
 *                           the card if the size is already gone)
 *  - /api/webhooks/stripe → post-payment decrement (source of truth update)
 *
 * Decrement uses optimistic concurrency (read current value, conditional
 * PATCH on that exact value, retry on conflict) since PostgREST can't do
 * atomic `stock_quantity - 1` updates over the REST API without a DB
 * function. Good enough for this venture's order volume.
 */

const VENTURE = "blazed_outfitters";

function supabaseEnv(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY ?? process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export interface StockCheckItem {
  slug: string;
  size: string;
  quantity: number;
}

export interface StockCheckResult {
  ok: boolean;
  /** Items that don't have enough stock left, with the actually available amount. */
  insufficient: { slug: string; name: string; size: string; requested: number; available: number }[];
}

interface SBVariantRow {
  id: string;
  product_id: string;
  stock_quantity: number;
  option_values: Record<string, string>;
  is_active: boolean;
}

async function fetchVariantsBySlug(
  env: { url: string; key: string },
  slug: string
): Promise<{ productId: string; productName: string; variants: SBVariantRow[] } | null> {
  const headers = {
    apikey: env.key,
    Authorization: `Bearer ${env.key}`,
  };

  const prodRes = await fetch(
    `${env.url}/rest/v1/products?venture=eq.${VENTURE}&slug=eq.${encodeURIComponent(slug)}&select=id,name&limit=1`,
    { headers, cache: "no-store" }
  );
  if (!prodRes.ok) return null;
  const prodData = (await prodRes.json()) as { id: string; name: string }[];
  const product = prodData[0];
  if (!product) return null;

  const varRes = await fetch(
    `${env.url}/rest/v1/product_variants?product_id=eq.${product.id}&is_active=eq.true&select=id,product_id,stock_quantity,option_values,is_active`,
    { headers, cache: "no-store" }
  );
  if (!varRes.ok) return null;
  const variants = (await varRes.json()) as SBVariantRow[];

  return { productId: product.id, productName: product.name, variants };
}

function findVariantForSize(variants: SBVariantRow[], size: string): SBVariantRow | null {
  const target = size.trim().toLowerCase();
  return (
    variants.find((v) =>
      Object.values(v.option_values ?? {}).some((val) => val.trim().toLowerCase() === target)
    ) ?? null
  );
}

/**
 * Checks whether every requested Supabase item still has enough stock.
 * Read-only — does not reserve or decrement anything (call before charging).
 */
export async function checkStock(items: StockCheckItem[]): Promise<StockCheckResult> {
  const env = supabaseEnv();
  if (!env) return { ok: true, insufficient: [] }; // Supabase not configured — don't block checkout

  const insufficient: StockCheckResult["insufficient"] = [];

  for (const item of items) {
    const found = await fetchVariantsBySlug(env, item.slug);
    if (!found) continue; // product not found in Supabase — not our concern here, WooCommerce path handles its own stock

    // No variants at all → product isn't size-tracked, treat as always available.
    if (found.variants.length === 0) continue;

    const variant = item.size ? findVariantForSize(found.variants, item.size) : null;
    const available = variant ? variant.stock_quantity : 0;

    if (!variant || available < item.quantity) {
      insufficient.push({
        slug: item.slug,
        name: found.productName,
        size: item.size,
        requested: item.quantity,
        available: Math.max(0, available),
      });
    }
  }

  return { ok: insufficient.length === 0, insufficient };
}

/**
 * Decrements stock for each item after a successful payment.
 * Optimistic-concurrency retry loop per item — never throws; logs failures
 * so a race or a since-changed stock count doesn't blow up order fulfilment
 * (the payment already succeeded, fulfilment must not be blocked by this).
 */
export async function decrementStock(items: StockCheckItem[]): Promise<void> {
  const env = supabaseEnv();
  if (!env) return;

  for (const item of items) {
    try {
      const found = await fetchVariantsBySlug(env, item.slug);
      if (!found || found.variants.length === 0) continue;

      const variant = item.size ? findVariantForSize(found.variants, item.size) : null;
      if (!variant) {
        console.error(`[stock] decrementStock: no matching variant for ${item.slug} / size ${item.size}`);
        continue;
      }

      const headers = {
        apikey: env.key,
        Authorization: `Bearer ${env.key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      };

      const currentId = variant.id;
      let currentQty = variant.stock_quantity;
      let attempts = 0;
      let success = false;

      while (attempts < 5 && !success) {
        attempts++;
        const newQty = Math.max(0, currentQty - item.quantity);

        const patchRes = await fetch(
          `${env.url}/rest/v1/product_variants?id=eq.${currentId}&stock_quantity=eq.${currentQty}`,
          {
            method: "PATCH",
            headers,
            body: JSON.stringify({ stock_quantity: newQty }),
          }
        );

        if (patchRes.ok) {
          const updated = (await patchRes.json()) as unknown[];
          if (updated.length > 0) {
            success = true;
            break;
          }
        }

        // Conflict (stock changed since we read it, e.g. concurrent sale) — re-read and retry.
        const refetch = await fetchVariantsBySlug(env, item.slug);
        const refreshed = refetch?.variants.find((v) => v.id === currentId);
        if (!refreshed) break;
        currentQty = refreshed.stock_quantity;
      }

      if (!success) {
        console.error(
          `[stock] decrementStock: failed to reserve stock for ${item.slug} / size ${item.size} after ${attempts} attempts — manual reconciliation needed`
        );
      } else {
        console.log(`[stock] Decremented ${item.slug} / ${item.size} by ${item.quantity}`);
      }
    } catch (err) {
      console.error(`[stock] decrementStock error for ${item.slug}:`, err);
    }
  }
}
