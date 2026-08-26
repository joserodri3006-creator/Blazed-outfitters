import { NextResponse } from "next/server";
import { getSaleProducts } from "@/lib/woocommerce";

export const dynamic = "force-dynamic";

// Temporary diagnostic endpoint — reports env var PRESENCE only (never values)
// and runs the actual getSaleProducts() path used by /sale, to pin down why
// the sale page shows no products in production. Remove after debugging.
export async function GET() {
  const hasServiceKey = !!process.env.SUPABASE_SERVICE_KEY;
  const hasAnonKey = !!process.env.SUPABASE_ANON_KEY;
  const hasUrl = !!process.env.SUPABASE_URL;

  let saleProducts: unknown[] = [];
  let saleError: string | null = null;
  try {
    saleProducts = await getSaleProducts();
  } catch (e) {
    saleError = e instanceof Error ? e.message : String(e);
  }

  return NextResponse.json({
    env: { hasUrl, hasServiceKey, hasAnonKey },
    saleProductsCount: saleProducts.length,
    saleProducts,
    saleError,
  });
}
