import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");

  if (!path) return new NextResponse("Missing path", { status: 400 });

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return new NextResponse("Not configured", { status: 500 });

  const client = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await client.storage
    .from("product-images")
    .download(path);

  if (error || !data) {
    return new NextResponse("Image not found", { status: 404 });
  }

  const buffer = await data.arrayBuffer();
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const contentType =
    ext === "png" ? "image/png" :
    ext === "webp" ? "image/webp" :
    ext === "gif" ? "image/gif" :
    "image/jpeg";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=604800, immutable",
    },
  });
}
