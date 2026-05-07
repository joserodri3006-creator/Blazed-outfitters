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

  const { data, error } = await client
    .from("products")
    .select("id, name, slug, images")
    .eq("venture", "blazed_outfitters")
    .eq("status", "active")
    .limit(5);

  return NextResponse.json({ url, error: error?.message ?? null, products: data });
}
