import { NextRequest } from "next/server";
import { getProducts, getProductsByTag } from "@/lib/woocommerce";

export async function GET(request: NextRequest) {
  const tag = request.nextUrl.searchParams.get("tag");

  try {
    const products = tag ? await getProductsByTag(tag) : await getProducts();
    return Response.json(products);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
