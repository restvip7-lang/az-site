// The ticket a lead form fetches when it appears (see src/lib/form-token.ts).
import { NextResponse } from "next/server";
import { issueFormToken } from "@/lib/form-token";
import { serverKey } from "@/lib/admin/secrets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ token: issueFormToken(serverKey("form-token")) }, { headers: { "Cache-Control": "no-store" } });
}
