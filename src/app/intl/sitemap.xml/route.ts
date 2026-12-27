import { LANGS } from "@/lib/i18n";
import { sitemapIndex, xmlResponse } from "@/lib/sitemap";

// Sitemap index of azpo.com, all languages but Russian (the middleware serves it there as /sitemap.xml).
export const revalidate = 600;

export async function GET() {
  return xmlResponse(await sitemapIndex(LANGS.filter((l) => l !== "ru")));
}
