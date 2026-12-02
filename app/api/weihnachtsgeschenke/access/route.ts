import { NextRequest, NextResponse } from "next/server";
import { accessToken, WEIHNACHTSGESCHENKE_COOKIE } from "@/lib/gift-guide-access";

function isValidPassword(input: string): boolean {
  const configured = process.env.WEIHNACHTSGESCHENKE_PASSWORD;
  return Boolean(configured && input && accessToken(input) === accessToken(configured));
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({})) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";

  if (!isValidPassword(password)) {
    return NextResponse.json({ success: false, error: "Passwort ist nicht korrekt." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(WEIHNACHTSGESCHENKE_COOKIE, accessToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/weihnachtsgeschenke",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}
