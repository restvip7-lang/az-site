// Live prices for the district comparison and the guides: average €/m² of apartments in the AZPO
// catalogue (villas and land would skew it), for Alanya as a whole and for each compared district.
import { getAllProperties } from "@/lib/api";
import { stats } from "@/lib/catalog";
import { ALANYA_SCORES } from "@/lib/district-scores";
import { money } from "@/lib/format";
import { curLang, tr } from "@/lib/lang";

export async function alanyaFlatPrices() {
  const all = (await getAllProperties()).filter((p) => p.city === "alanya");
  const flats = all.filter((p) => p.types.includes("Квартиры"));
  const by: Record<string, number | null> = {};
  for (const d of ALANYA_SCORES) by[d.slug] = stats(flats.filter((p) => p.districtSlug === d.slug)).avgM2;
  // Districts with a price, cheapest first.
  const ranked = ALANYA_SCORES.map((d) => d.slug).filter((s) => by[s] != null).sort((a, b) => by[a]! - by[b]!);
  return { all, avg: stats(flats).avgM2, by, ranked };
}

export const eur = (n: number) => money(n, "EUR", curLang());

/** "Самый доступный метр в Алании" and the like, for one district. */
export function priceNote(slug: string, p: Awaited<ReturnType<typeof alanyaFlatPrices>>) {
  const pm = p.by[slug];
  if (pm == null) return null;
  const i = p.ranked.indexOf(slug);
  if (i === 0) return tr("самый доступный метр в Алании", "the lowest price per metre in Alanya");
  if (i === p.ranked.length - 1) return tr("самый дорогой метр в Алании", "the highest price per metre in Alanya");
  if (!p.avg) return null;
  return pm < p.avg ? tr(`ниже среднего по Алании (${eur(p.avg)})`, `below the Alanya average (${eur(p.avg)})`, { fa: `پایین‌تر از میانگین آلانیا (${eur(p.avg)})`, de: `unter dem Durchschnitt von Alanya (${eur(p.avg)})` }) : tr(`выше среднего по Алании (${eur(p.avg)})`, `above the Alanya average (${eur(p.avg)})`, { fa: `بالاتر از میانگین آلانیا (${eur(p.avg)})`, de: `über dem Durchschnitt von Alanya (${eur(p.avg)})` });
}
