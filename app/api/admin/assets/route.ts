import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json() as Record<string, string>;
  const res = await query(
    `insert into affiliate_assets (title, description, category, file_url, thumbnail_url, status)
     values ($1,$2,$3,$4,$5,coalesce($6,'active')) returning *`,
    [body.title, body.description || null, body.category, body.fileUrl, body.thumbnailUrl || null, body.status || "active"],
  );
  return NextResponse.json(res.rows[0], { status: 201 });
}
