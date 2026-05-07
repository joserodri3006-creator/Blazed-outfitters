import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return NextResponse.json({ error: "env vars missing", url: !!url, key: !!key });
  }

  const client = createClient(url, key, { auth: { persistSession: false } });

  // All active products with tags
  const { data: products, error: prodErr } = await client
    .from("products")
    .select(`
      id, name, slug,
      tags:product_tag_map(tag:product_tags(name))
    `)
    .eq("venture", "blazed_outfitters")
    .eq("status", "active");

  // All tags for this venture (via join)
  const { data: allTags, error: tagErr } = await client
    .from("product_tags")
    .select("id, name")
    .limit(50);

  return NextResponse.json({
    error: prodErr?.message ?? tagErr?.message ?? null,
    products,
    allTags,
  });
}
