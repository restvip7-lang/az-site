import { sitemapIndex, xmlResponse } from "@/lib/sitemap";

export const revalidate = 600;

export async function GET() {
  return xmlResponse(await sitemapIndex());
}
