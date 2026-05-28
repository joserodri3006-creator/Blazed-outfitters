import { NextResponse } from "next/server";
import { processAffiliateStatusEmailEvents } from "@/lib/affiliate/service";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const results = await processAffiliateStatusEmailEvents();
  return NextResponse.json({ ok: true, processed: results.length, results });
}

export async function POST(request: Request) {
  return GET(request);
}
