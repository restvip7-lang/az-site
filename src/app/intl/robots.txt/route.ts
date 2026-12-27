import { intlUrl } from "@/lib/domains";
import { robotsTxt } from "@/lib/robots";

// robots.txt of azpo.com (the middleware serves it there as /robots.txt).
export const dynamic = "force-static";

export function GET() {
  return robotsTxt(intlUrl());
}
