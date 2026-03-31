import { NextRequest } from "next/server";

export async function POST(request: NextRequest) {
  const { email } = await request.json();

  if (!email || typeof email !== "string") {
    return Response.json({ error: "E-Mail fehlt" }, { status: 400 });
  }

  const apiKey = process.env.BREVO_API_KEY;
  const listId = Number(process.env.BREVO_LIST_ID);

  if (!apiKey || !listId) {
    return Response.json({ error: "Brevo nicht konfiguriert" }, { status: 500 });
  }

  const res = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      email,
      listIds: [listId],
      updateEnabled: true,
    }),
  });

  // 201 = created, 204 = already exists but updated
  if (res.status === 201 || res.status === 204) {
    return Response.json({ ok: true });
  }

  const body = await res.json().catch(() => ({}));
  console.error("Brevo error:", res.status, body);
  return Response.json(
    { error: (body as { message?: string }).message ?? "Brevo-Fehler" },
    { status: 500 }
  );
}
