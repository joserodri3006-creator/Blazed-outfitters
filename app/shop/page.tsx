import { getProductsFiltered } from "@/lib/woocommerce";
import ShopPage from "@/app/components/ShopPage";

export default async function Shop() {
  const { products, total } = await getProductsFiltered({
    per_page: 12,
    page: 1,
    orderby: "popularity",
    order: "desc",
  });

  return <ShopPage initialProducts={products} initialTotal={total} />;
}
