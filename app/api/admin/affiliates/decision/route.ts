import { NextResponse } from "next/server";
import { updateAffiliateDecision } from "@/lib/affiliate/service";
import { verifyAffiliateDecisionToken } from "@/lib/affiliate/utils";

export async function POST(request: Request) {
  const body = await request.json() as {
    id?: string;
    token?: string;
    decision?: string;
    note?: string;
  };

  if (!body.id || !body.token || !verifyAffiliateDecisionToken(body.id, body.token)) {
    return NextResponse.json({ error: "Ungueltiger Entscheidungslink." }, { status: 401 });
  }

  if (body.decision !== "active" && body.decision !== "rejected") {
    return NextResponse.json({ error: "Ungueltige Entscheidung." }, { status: 400 });
  }

  const affiliate = await updateAffiliateDecision({
    id: body.id,
    status: body.decision,
    note: body.note,
  });

  if (!affiliate) return NextResponse.json({ error: "Bewerbung nicht gefunden." }, { status: 404 });
  return NextResponse.json({ ok: true, affiliate });
}
