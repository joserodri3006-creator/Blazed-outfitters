import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  const res = await query(
    `select id, title, description, category, file_url, thumbnail_url
     from affiliate_assets where status = 'active' order by category, created_at desc`,
  );
  return NextResponse.json(res.rows);
}
