import { NextResponse } from "next/server";
import { getRubRates } from "@/lib/fx";

// Bank of Russia rates for the currency switch; cached for half a day like the page-side conversion.
export async function GET() {
  const r = await getRubRates();
  if (!r) return NextResponse.json(null, { status: 503 });
  return NextResponse.json(r, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=43200" } });
}
