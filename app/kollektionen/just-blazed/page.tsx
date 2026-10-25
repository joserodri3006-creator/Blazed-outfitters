import type { Metadata } from "next";
import { getProductsByCollection, type WooProduct } from "@/lib/woocommerce";
import JustBlazedPage from "./JustBlazedPage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "JUST BLAZED. | Blazed Outfitters | No explanation needed" },
  description:
    "JUST BLAZED. ist eine Streetwear-Kollektion über Haltung, Identität und den Mut, nichts erklären zu müssen.",
  alternates: { canonical: "https://blazedoutfitters.com/kollektionen/just-blazed" },
  openGraph: {
    type: "website",
    url: "https://blazedoutfitters.com/kollektionen/just-blazed",
    title: "JUST BLAZED. – No explanation needed.",
    description: "Eine Kollektion in vier Kapiteln. Klarer Look. Eigene Haltung.",
    images: [
      {
        url: "https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_collage.jpg",
        alt: "JUST BLAZED. Kollektion",
      },
    ],
  },
};

function previewCollectionProducts(): WooProduct[] {
  const image = (src: string, alt: string) => [{ src, alt }];
  return [
    {
      id: 1001, name: "JUST BLAZED. No Explanation Hoodie", slug: "just-blazed-no-explanation-hoodie", price: "60", regular_price: "60", sale_price: "", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg", "JUST BLAZED. No Explanation Hoodie"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 0, status: "draft",
    },
    {
      id: 1002, name: "JUST BLAZED. Signature Crewneck", slug: "just-blazed-signature-crewneck", price: "55", regular_price: "55", sale_price: "", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Green_Front.jpg", "JUST BLAZED. Signature Crewneck"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 0, status: "draft",
    },
    {
      id: 1003, name: "JUST BLAZED. Essential Zip Hoodie", slug: "just-blazed-essential-zip-hoodie", price: "65", regular_price: "65", sale_price: "", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/1f44d7f5-070f-4282-b14f-614d76503ec4/Marine_blue_Zip_hoodie_mit_Mode.jpg", "JUST BLAZED. Essential Zip Hoodie"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 0, status: "draft",
    },
    {
      id: 1004, name: "JUST BLAZED. Focus Oversized Tee", slug: "just-blazed-focus-oversized-tee", price: "35", regular_price: "35", sale_price: "", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/36d11c03-d4dd-445f-af17-824f194e62a0/Just_Blazed_Front.jpg", "JUST BLAZED. Focus Oversized Tee"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 0, status: "draft",
    },
    {
      id: 1005, name: "JUST BLAZED Jogginghose", slug: "just-blazed-jogginghose", price: "35", regular_price: "35", sale_price: "", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/just-blazed-jogginghose-main-1792689572938.jpg", "JUST BLAZED Jogginghose"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 100, status: "draft",
    },
    {
      id: 1006, name: "JUST BLAZED Set: No Explanation Hoodie + Jogginghose", slug: "just-blazed-set-hoodie-jogginghose", price: "90", regular_price: "95", sale_price: "90", images: image("https://bshuqljbanmphmjyicdc.supabase.co/storage/v1/object/public/product-images/blazed_outfitters/f720a0db-feac-4dc6-a815-222f018a6540/JB_Back_mit_Model.jpg", "JUST BLAZED Set"), categories: [], tags: [], attributes: [], stock_status: "outofstock", stock_quantity: 0, status: "draft",
    },
  ];
}

export default async function JustBlazedCollectionPage() {
  const includeDrafts = process.env.VERCEL_ENV !== "production";
  let products = await getProductsByCollection("just_blazed", includeDrafts).catch(() => [] as WooProduct[]);
  if (includeDrafts && products.length === 0) products = previewCollectionProducts();
  return <JustBlazedPage products={products} />;
}
