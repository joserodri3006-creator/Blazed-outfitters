import { NextRequest, NextResponse } from "next/server";

/**
 * Protect /konto routes: redirect to /auth/login if the Supabase
 * auth cookie is absent. Full session validation happens in the
 * Server Component itself via createClient() → supabase.auth.getUser().
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/konto")) {
    return NextResponse.next();
  }

  // Supabase sets cookies with prefix sb-<project-ref>-auth-token
  const hasSession = [...request.cookies.getAll()].some(
    (c) => c.name.startsWith("sb-") && c.name.endsWith("-auth-token")
  );

  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/konto/:path*"],
};
