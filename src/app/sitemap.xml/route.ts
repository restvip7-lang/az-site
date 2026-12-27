import { splitDomains } from "@/lib/domains";
import { LANGS } from "@/lib/i18n";
import { sitemapIndex, xmlResponse } from "@/lib/sitemap";

// Sitemap index of azpo.ru: all languages on one domain, Russian only when the others live on azpo.com.
export const revalidate = 600;

export async function GET() {
  return xmlResponse(await sitemapIndex(splitDomains() ? ["ru"] : [...LANGS]));
}
