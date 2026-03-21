import { getProducts } from "@/lib/woocommerce";

export async function GET() {
  try {
    const products = await getProducts();
    return Response.json(products);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
