// Choices for the object form: cities and their districts (from the live catalogue and the geo dictionary).
import "server-only";
import { getAllProperties } from "@/lib/api";
import { geoIndex } from "@/lib/catalog";
import { CITIES, districtName } from "@/lib/geo";
import type { ObjectOptions } from "@/components/admin/ObjectForm";
import type { Lang as AdminLang } from "@/lib/admin/i18n";
import { translate } from "@/lib/admin/i18n";

/** Place names: Russian for the Russian admin, the Latin (English) spelling for Turkish and English. */
const geoLang = (lang: AdminLang) => (lang === "ru" ? "ru" : "en");

export async function objectOptions(lang: AdminLang = "ru"): Promise<ObjectOptions> {
  const gl = geoLang(lang);
  const geo = geoIndex(await getAllProperties());
  const cities = Object.entries(CITIES).map(([key, c]) => {
    const raw = new Map<string, string>(); // district slug → name as stored
    for (const [slug, v] of geo.cities.get(key)?.districts ?? []) raw.set(slug, v.name);
    for (const slug of c.order ?? []) if (!raw.has(slug)) raw.set(slug, slug);
    const districts = [...raw].map(([slug, value]) => ({ value, label: districtName(slug, value, gl) })).sort((a, b) => a.label.localeCompare(b.label, lang));
    return { key, name: gl === "ru" ? c.ru : c.en, districts };
  });
  return { cities };
}

/** Places an article can be about: "alanya" (the whole city) or "alanya/mahmutlar". */
export function geoOptions(lang: AdminLang = "ru") {
  const gl = geoLang(lang);
  return Object.entries(CITIES).flatMap(([key, c]) => {
    const city = gl === "ru" ? c.ru : c.en;
    return [
      { value: key, label: translate(lang, "{0}: весь город", [city]) },
      ...(c.order ?? []).map((d) => ({ value: `${key}/${d}`, label: `${city} · ${districtName(d, null, gl)}` })),
    ];
  });
}

export const isGeo = (v: string) => {
  const [city, district, extra] = v.split("/");
  return !extra && Boolean(CITIES[city]) && (!district || (CITIES[city].order ?? []).includes(district));
};
