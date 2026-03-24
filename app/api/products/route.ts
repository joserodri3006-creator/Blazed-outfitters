import { NextRequest, NextResponse } from "next/server";
import { getProductsFiltered } from "@/lib/woocommerce";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  try {
    const { products, total } = await getProductsFiltered({
      tag:      sp.get("tag")      ?? undefined,
      page:     parseInt(sp.get("page")     ?? "1",  10),
      per_page: parseInt(sp.get("per_page") ?? "12", 10),
      orderby:  sp.get("orderby") ?? undefined,
      order:    sp.get("order")   ?? undefined,
      search:   sp.get("search")  ?? undefined,
    });

    return NextResponse.json(products, {
      headers: { "X-Total-Count": String(total) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
