// Hero search on the home page: the classic form's catalogue address and its link with the AI search.
import type { AiResult } from "./ai-search";
import { onlyDigits } from "./digits";
import type { Lang } from "./lang";

/** complexes: "1" for the "Новостройки" tab (developers' projects), "" otherwise. */
export interface Classic { city: string; district: string; type: string; feature: string; rooms: string; min: string; max: string; id: string; complexes: string }
export const EMPTY: Classic = { city: "", district: "", type: "", feature: "", rooms: "", min: "", max: "", id: "", complexes: "" };
const LANDING_BUDGETS = [100_000, 150_000, 200_000];
/** Features with a landing across all property types (catalog TYPELESS_FEATURES). */
const TYPELESS = ["citizenship", "residence-permit", "investment", "exclusive"];
export const digits = (v: string) => Number(onlyDigits(v)) || 0;

/**
 * Catalogue address of the classic form: the clean landing URL where one exists
 * (/ru/turkey/alanya/sale/apartments/2-bedrooms/), GET parameters only for the rest.
 * Without a type or a feature it is the hub: /alanya/sale/ redirects to /alanya/ and loses the parameters.
 */
export function classicHref(s: Classic, types: { value: string; residential: boolean }[], lang: Lang) {
  const params = new URLSearchParams();
  if (s.complexes) {
    if (s.rooms) params.set("rooms", s.rooms);
    if (digits(s.min)) params.set("price_from", String(digits(s.min)));
    if (digits(s.max)) params.set("price_to", String(digits(s.max)));
    const path = `/${lang}/turkey/${[s.city, s.city && s.district, "sale", "complexes"].filter(Boolean).map((p) => `${p}/`).join("")}`;
    return params.size ? `${path}?${params}` : path;
  }
  // Citizenship, residence permit and investment have landings across all types; other features only under
  // a property type, and apartments are most of the catalogue.
  const all = !s.type && TYPELESS.includes(s.feature);
  const ty = all ? undefined : types.find((x) => x.value === (s.type || (s.feature ? "apartments" : "")));
  let feat = s.feature;
  // Exclusives of one type are that type with a condition: there are no such landings.
  if (feat === "exclusive" && !all) { feat = ""; params.set("tags", "exclusive"); }
  if (!feat && ty?.residential && Number(s.rooms) >= 1 && Number(s.rooms) <= 4) feat = s.rooms === "1" ? "1-bedroom" : `${s.rooms}-bedrooms`;
  else if (s.rooms) params.set("rooms", s.rooms);
  const maxN = digits(s.max);
  const minN = digits(s.min);
  if (ty?.residential && !feat && maxN && !minN && LANDING_BUDGETS.includes(maxN)) feat = `price-to-${maxN}`;
  else {
    if (minN) params.set("price_from", String(minN));
    if (maxN) params.set("price_to", String(maxN));
  }
  const parts = [s.city, s.city && s.district, (ty || all) && "sale", ty?.value, (ty || all) && feat].filter(Boolean);
  const path = `/${lang}/turkey/${parts.map((p) => `${p}/`).join("")}`;
  return params.size ? `${path}?${params}` : path;
}

/** The fields of the classic form filled from what the AI search understood. */
export function fromAi(r: AiResult): Classic {
  return {
    ...EMPTY,
    city: r.city ?? "",
    district: r.district ?? "",
    type: r.type ?? "",
    feature: r.features[0] ?? "",
    rooms: r.rooms === undefined ? "" : String(Math.min(r.rooms, 5)),
    min: r.priceFrom ? String(r.priceFrom) : "",
    max: r.priceTo ? String(r.priceTo) : "",
  };
}
