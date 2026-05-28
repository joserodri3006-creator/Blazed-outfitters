import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/affiliate/auth";
import { affiliateByUserId } from "@/lib/affiliate/service";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null, affiliate: null }, { status: 401 });
  const affiliate = await affiliateByUserId(user.id);
  return NextResponse.json({ user, affiliate });
}
