// robots.txt from spec 11.1. AI crawlers are allowed by the common "User-agent: *" group.
// The demo stays closed: every group also gets "Disallow: /" until NEXT_PUBLIC_INDEXABLE=1.
// Each domain has its own file naming its own sitemap (azpo.ru: Russian, azpo.com: the other languages).
import { INDEXABLE } from "./site";

export function robotsTxt(base: string) {
  const closed = INDEXABLE ? "" : "Disallow: /\n";
  const body = `${INDEXABLE ? "" : "# Demo: the whole site is closed until launch on the real domain.\n"}User-agent: *
${closed}Disallow: /*/favorites/
Disallow: /search/
Disallow: /*?*sort=
Disallow: /*?*view=
Disallow: /api/
Disallow: /admin/

User-agent: Yandex
${closed}Disallow: /*/favorites/
Disallow: /search/
Disallow: /api/
Disallow: /admin/
Clean-param: sort&view&utm_source&utm_medium&utm_campaign&utm_content&utm_term

Sitemap: ${base}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
