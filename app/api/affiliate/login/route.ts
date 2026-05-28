import { NextResponse } from "next/server";
import { authenticate, createSession } from "@/lib/affiliate/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { email?: string; password?: string };
    const user = await authenticate(String(body.email ?? ""), String(body.password ?? ""));
    if (!user) return NextResponse.json({ error: "Login fehlgeschlagen." }, { status: 401 });
    await createSession(user.id);
    return NextResponse.json({ ok: true, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
