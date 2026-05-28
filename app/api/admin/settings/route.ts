import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/affiliate/auth";
import { query } from "@/lib/db";

export async function GET() {
  await requireAdmin();
  const res = await query(`select key, value from affiliate_settings order by key`);
  return NextResponse.json(res.rows);
}

export async function PATCH(request: Request) {
  await requireAdmin();
  const body = await request.json() as Record<string, unknown>;
  for (const [key, value] of Object.entries(body)) {
    await query(
      `insert into affiliate_settings (key, value) values ($1, $2::jsonb)
       on conflict (key) do update set value = excluded.value`,
      [key, JSON.stringify(value)],
    );
  }
  return NextResponse.json({ ok: true });
}
