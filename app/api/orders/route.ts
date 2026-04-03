import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export interface WooOrder {
  id: number;
  status: string;
  date_created: string;
  total: string;
  payment_method_title: string;
  line_items: Array<{
    id: number;
    name: string;
    quantity: number;
    total: string;
    image?: { src: string };
  }>;
  shipping: {
    address_1: string;
    postcode: string;
    city: string;
    country: string;
  };
}

export async function GET() {
  const user = await getSession();
  if (!user) return NextResponse.json({ error: "Nicht eingeloggt." }, { status: 401 });

  const wooUrl = process.env.WOOCOMMERCE_URL;
  const wooKey = process.env.WOOCOMMERCE_KEY;
  const wooSecret = process.env.WOOCOMMERCE_SECRET;
  if (!wooUrl || !wooKey || !wooSecret) {
    return NextResponse.json({ error: "Server nicht konfiguriert." }, { status: 500 });
  }

  const auth = `Basic ${Buffer.from(`${wooKey}:${wooSecret}`).toString("base64")}`;
  const res = await fetch(
    `${wooUrl}/wp-json/wc/v3/orders?customer=${user.id}&per_page=50&orderby=date&order=desc`,
    { headers: { Authorization: auth }, cache: "no-store" }
  );

  if (!res.ok) return NextResponse.json({ orders: [] });

  const orders = await res.json() as WooOrder[];
  return NextResponse.json({ orders });
}
