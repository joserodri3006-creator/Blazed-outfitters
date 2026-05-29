import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export async function GET() {
  await requireAdmin();
  const res = await query(
    `select id, title, description, category, file_url, thumbnail_url, status, created_at
     from affiliate_assets
     order by created_at desc`,
  );
  return NextResponse.json(res.rows);
}

export async function POST(request: Request) {
  await requireAdmin();
  const body = await request.json() as Record<string, string>;
  if (!body.title || !body.category || !body.fileUrl) {
    return NextResponse.json({ error: "Titel, Kategorie und Datei-URL sind erforderlich." }, { status: 400 });
  }
  const res = await query(
    `insert into affiliate_assets (title, description, category, file_url, thumbnail_url, status)
     values ($1,$2,$3,$4,$5,coalesce($6,'active')) returning *`,
    [body.title, body.description || null, body.category, body.fileUrl, body.thumbnailUrl || null, body.status || "active"],
  );
  return NextResponse.json(res.rows[0], { status: 201 });
}

export async function PATCH(request: Request) {
  await requireAdmin();
  const body = await request.json() as Record<string, string>;
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const res = await query(
    `update affiliate_assets
     set title = coalesce(nullif($2, ''), title),
         description = nullif($3, ''),
         category = coalesce(nullif($4, ''), category),
         file_url = coalesce(nullif($5, ''), file_url),
         thumbnail_url = nullif($6, ''),
         status = coalesce(nullif($7, ''), status)
     where id = $1
     returning *`,
    [
      body.id,
      body.title ?? "",
      body.description ?? "",
      body.category ?? "",
      body.fileUrl ?? "",
      body.thumbnailUrl ?? "",
      body.status ?? "",
    ],
  );
  return NextResponse.json(res.rows[0]);
}

export async function DELETE(request: Request) {
  await requireAdmin();
  const body = await request.json().catch(() => ({})) as { id?: string; hardDelete?: boolean };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  if (body.hardDelete) {
    await query(`delete from affiliate_assets where id = $1`, [body.id]);
    return NextResponse.json({ ok: true, deleted: true });
  }

  const res = await query(
    `update affiliate_assets set status = 'archived' where id = $1 returning *`,
    [body.id],
  );
  return NextResponse.json(res.rows[0]);
}
