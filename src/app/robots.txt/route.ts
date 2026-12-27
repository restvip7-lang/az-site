import { ruUrl } from "@/lib/domains";
import { robotsTxt } from "@/lib/robots";

export const dynamic = "force-static";

export function GET() {
  return robotsTxt(ruUrl());
}
