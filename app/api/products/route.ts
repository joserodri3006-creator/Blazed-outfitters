import { NextRequest } from "next/server";
import { getProducts, getProductsByTag } from "@/lib/woocommerce";

export async function GET(request: NextRequest) {
  const tags = request.nextUrl.searchParams.getAll("tag");

  try {
    let products;
    if (tags.length === 0) {
      products = await getProducts();
    } else if (tags.length === 1) {
      products = await getProductsByTag(tags[0]);
    } else {
      // Fetch all tags in parallel and deduplicate by id
      const results = await Promise.all(tags.map((t) => getProductsByTag(t)));
      const seen = new Set<number>();
      products = results.flat().filter((p) => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
      });
    }
    return Response.json(products);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
