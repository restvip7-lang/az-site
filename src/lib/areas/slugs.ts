// Addresses of the guides to the districts of Antalya, /blog/area-guides/<slug>/. Without texts: the middleware reads it too.
export const AREA_SLUGS = ["konyaalti", "muratpasa", "lara", "altintas", "kepez", "dosemealti", "kemer", "belek"] as const;
export type AreaSlug = (typeof AREA_SLUGS)[number];

/** The page that compares the districts on a map: /blog/area-guides/antalya/. */
export const AREAS_HUB = "antalya";
export const AREA_PAGES: readonly string[] = [AREAS_HUB, ...AREA_SLUGS];

export const isArea = (slug: string): slug is AreaSlug => (AREA_SLUGS as readonly string[]).includes(slug);
/** Pages of the blog that exist in every language: ["area-guides", "konyaalti"]. */
export const isAreaPage = (category?: string, slug?: string) => category === "area-guides" && !!slug && AREA_PAGES.includes(slug);
