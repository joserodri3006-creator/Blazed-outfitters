import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const url  = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/konto";

  if (code) {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll()   { return cookieStore.getAll(); },
          setAll(cs) { cs.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); },
        },
      }
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    // Create customers row if not yet present (e.g. after email confirmation)
    if (!error && data.user) {
      const { data: existing } = await supabase
        .from("customers")
        .select("id")
        .eq("user_id", data.user.id)
        .eq("venture", "blazed_outfitters")
        .maybeSingle();

      if (!existing) {
        const meta = data.user.user_metadata as {
          first_name?: string; last_name?: string;
        };
        await supabase.from("customers").insert({
          user_id:    data.user.id,
          venture:    "blazed_outfitters",
          first_name: meta.first_name ?? "",
          last_name:  meta.last_name  ?? "",
          email:      data.user.email ?? "",
        });
      }
    }
  }

  return NextResponse.redirect(new URL(next, request.url));
}
