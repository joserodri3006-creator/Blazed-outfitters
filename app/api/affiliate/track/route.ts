import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code     = searchParams.get("code") ?? "";
  const redirect = searchParams.get("redirect") ?? "/shop";

  console.log("[affiliate] visit", { code, ts: new Date().toISOString(), ua: request.headers.get("user-agent") });

  const safeRedirect = redirect.startsWith("/") ? redirect : "/shop";
  return NextResponse.redirect(new URL(safeRedirect, request.url));
}
