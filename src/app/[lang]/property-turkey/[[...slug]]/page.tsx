import { permanentRedirect } from "next/navigation";
import { getAllProperties, getPropertyDetails } from "@/lib/api";
import { FEATURES, TYPES, cardPath, geoIndex, listingPath, type Query } from "@/lib/catalog";
import { hrefFor } from "@/lib/domains";
import { slugify } from "@/lib/geo";
import { setLang } from "@/lib/lang";

// Old URLs of azpo.ru and of the first demo: /ru/property-turkey/1044, /property-turkey/alanya/villas,
// /en/property-turkey/Alanya/Mahmutlar/… They answer with one permanent redirect to the new structure
// (on the language's own domain when there are two).
export const dynamic = "force-dynamic";

export default async function Legacy({ params }: { params: Promise<{ lang: string; slug?: string[] }> }) {
  const { lang, slug } = await params;
  setLang(lang);
  const seg = (slug ?? []).map((s) => decodeURIComponent(s).trim().toLowerCase()).filter(Boolean);
  const all = await getAllProperties();
  const geo = geoIndex(all);

  if (seg.length === 1 && /^\d+$/.test(seg[0])) {
    const id = Number(seg[0]);
    // A sold object is no longer in the list, but still has its page.
    const p = all.find((x) => x.id === id) ?? (await getPropertyDetails(id))?.property;
    // A removed object: the catalogue.
    permanentRedirect(hrefFor(p ? cardPath(p) : listingPath({})));
  }

  const q: Omit<Query, "page"> = {};
  for (const s of seg) {
    const slug = slugify(s);
    // azpo.ru listed some districts as places of their own (/property-turkey/kemer/, /property-turkey/kas/).
    const cityOf = !q.city && !geo.cities.has(slug) ? [...geo.cities].find(([, c]) => c.districts.has(slug))?.[0] : undefined;
    if (!q.city && geo.cities.has(slug)) q.city = slug;
    else if (cityOf) Object.assign(q, { city: cityOf, district: slug });
    else if (q.city && !q.district && geo.cities.get(q.city)!.districts.has(slug)) q.district = slug;
    else if (!q.type) {
      const t = TYPES.find((t) => t.slug === slug || t.api.toLowerCase() === s);
      if (t) q.type = t.slug;
      const f = FEATURES.find((f) => f.label.toLowerCase() === s);
      if (f) q.feature = f.slug;
    }
  }
  if (q.feature && !q.type) q.feature = undefined;
  if (q.type) q.deal = "sale";
  permanentRedirect(hrefFor(listingPath(q)));
}
