// "Опишите, что ищете": turns a free-text request into a catalogue address.
// Version 1 understands the request by rules (city, district, type, rooms, budget, features), works
// in the browser without a server call and shows what it understood as chips. A language model can
// take over the requests it does not understand later, behind the same result shape.

import { money } from "./format";
import { trIn, type Lang } from "./lang";
import { latinDigits } from "./digits";

export interface AiVocab {
  cities: { slug: string; label: string; forms: string[] }[];
  districts: { slug: string; city: string; label: string; forms: string[] }[];
  types: { slug: string; label: string; residential: boolean }[];
  features: { slug: string; label: string }[];
}

export type ChipKey = "city" | "district" | "type" | "rooms" | "price" | `f:${string}`;
export interface Chip { key: ChipKey; label: string }

export interface AiResult {
  city?: string;
  district?: string;
  type?: string;
  rooms?: number; // 0 = studio
  priceFrom?: number;
  priceTo?: number;
  features: string[];
  chips: Chip[];
}

const norm = (s: string) => latinDigits(s).toLowerCase().replace(/ё/g, "е").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ").replace(/[^\p{L}\p{N}+.,$€ ]+/gu, " ").replace(/\s+/g, " ").trim();

/** A word that starts with `stem` (Russian endings change: Махмутлар, Махмутларе). */
const startsWord = (text: string, stem: string) => new RegExp(`(?<![\\p{L}])${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(text);
/** A short district name (Оба) is also an ordinary Russian word: it counts only as a whole word written with a capital letter. */
function shortName(input: string, w: string) {
  const m = input.replace(/ё/g, "е").match(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, "iu"));
  return !!m && (/^[a-z]+$/.test(w) || /\p{Lu}/u.test(m[0][0]));
}

/** Stems to look for: the form itself and, for Russian, the form without its last vowel (Алания → алани). */
function stems(forms: string[]) {
  const out = new Set<string>();
  for (const f of forms) {
    const n = norm(f);
    if (n.length < 3) continue;
    out.add(n);
    const cut = n.replace(/[аеиоуыэюяйь]$/u, "");
    if (cut.length >= 4 && cut !== n) out.add(cut);
  }
  return [...out];
}

/** Colloquial spellings of the main cities that the rules above miss (Аланья, Анталье). */
const CITY_EXTRA: Record<string, string[]> = { alanya: ["алан"], antalya: ["антал"], istanbul: ["истанбул"] };

const TYPE_RX: Record<string, RegExp> = {
  apartments: /квартир|апартамент|апарт(?![\p{L}])|flat|apartment|wohnung|однушк|двушк|трешк|студи|آپارتمان|استودیو/u,
  villas: /вилл|коттедж|таунхаус|частн\S* дом|(?<![\p{L}])дом(?:а|ик)?(?![\p{L}])|villa|villen|house|haus(?![\p{L}])|häuser|ویلا|خانه/u,
  penthouses: /пентхаус|penthouse|پنت ?هاوس/u,
  duplexes: /дуплекс|duplex|maisonett|دوبلکس/u,
  commercial: /коммерч|commercial|gewerbe|ladenlokal|помещени|تجاری|مغازه/u,
  hotels: /отел|гостиниц|hotel|هتل/u,
};

const FEATURE_RX: Record<string, RegExp> = {
  exclusive: /эксклюзив|exclusive|exklusiv|انحصاری/u,
  "sea-view": /вид\S* на море|морск\S* вид|sea ?view|meer(?:es)?blick|blick (?:aufs|auf das) meer|(?:دید|چشم ?انداز|ویو)\S* (?:به )?دریا|رو به دریا/u,
  "first-line": /перв\S* лини|(?:у|возле|рядом с) (?:мор|пляж)|first ?line|beachfront|erste\S* (?:meeres)?linie|(?:am|nahe) (?:meer|strand)|strandnah|خط اول|(?:کنار|لب|نزدیک)\S* (?:دریا|ساحل)/u,
  citizenship: /гражданств|паспорт|citizenship|staatsbürger|شهروندی|پاسپورت|تابعیت/u,
  "residence-permit": /внж|вид\S* на жительств|residen|aufenthalt|اقامت/u,
  new: /новостро|new ?build|neubau|نوساز/u,
  resale: /втори[чк]|resale|bestand|gebraucht|دست[ \u200c]?دوم/u,
  "from-developer": /от застройщик|from (?:the )?developer|vom bauträger|از سازنده/u,
  luxury: /элит|люкс|премиум|luxury|premium|luxus|لوکس/u,
  cheap: /недорог|дешев|бюджетн\S* (?:вариант|квартир|жиль)|эконом|cheap|affordable|günstig|billig|preiswert|ارزان/u,
  investment: /инвест|под аренд|сдава|сдачи|доходн|investment|rental|kapitalanlage|vermiet|rendite|سرمایه ?گذاری|اجاره/u,
};

const ROOM_WORDS: [RegExp, number][] = [
  [/студи|studio|استودیو/u, 0],
  [/однушк|однокомнат|(?:1|одн[аио]) спальн|one bed|1 bed|(?:1|ein) ?schlafzimmer|(?:2|zwei) ?zimmer|(?:1|یک) ?خوابه?/u, 1],
  [/двушк|двухкомнат|(?:2|две) спальн|two bed|2 bed|(?:2|zwei) ?schlafzimmer|(?:3|drei) ?zimmer|(?:2|دو) ?خوابه?/u, 2],
  [/трешк|трехкомнат|(?:3|три) спальн|three bed|3 bed|(?:3|drei) ?schlafzimmer|(?:4|vier) ?zimmer|(?:3|سه) ?خوابه?/u, 3],
  [/четырехкомнат|(?:4|четыре) спальн|four bed|4 bed|(?:4|vier) ?schlafzimmer|(?:5|fünf) ?zimmer|(?:4|چهار) ?خوابه?/u, 4],
];

const fmt = (n: number, lang: Lang) => (lang === "en" ? `${n.toLocaleString("en-GB")} €` : money(n, "EUR", lang));

/** "150", "150 000", "1,2" + unit → euros. Bare numbers under 10 000 are read as thousands ("до 150"). */
function amount(num: string, unit: string | undefined) {
  const n = Number(num.replace(/[ .](?=\d{3}(?!\d))/g, "").replace(",", "."));
  if (!Number.isFinite(n) || n <= 0) return undefined;
  if (unit && /^(?:млн|миллион|mio|million|m|mln|میلیون)/u.test(unit)) return Math.round(n * 1_000_000);
  if (unit && /^(?:тыс|к|k|tsd|tausend|هزار)/u.test(unit)) return Math.round(n * 1000);
  return n < 10_000 ? Math.round(n * 1000) : Math.round(n);
}

const NUM = "(\\d[\\d .,]*\\d|\\d)";
const UNIT = "\\s*(млн|миллион\\S*|тыс\\S*|к|k|tsd|tausend|mio|million\\S*|m|mln|هزار|میلیون)?(?![\\p{L}])";

export function parseRequest(input: string, v: AiVocab, lang: Lang = "ru"): AiResult {
  let text = norm(input);
  const r: AiResult = { features: [], chips: [] };

  // Rooms first, so "2+1" is not read as a price.
  const plus = text.match(/(?<!\d)([0-6])\s*\+\s*1(?!\d)/);
  if (plus) {
    r.rooms = Number(plus[1]);
    text = text.replace(plus[0], " ");
  } else {
    for (const [rx, n] of ROOM_WORDS) {
      const m = text.match(rx);
      if (m) { r.rooms = n; break; }
    }
  }
  text = text.replace(/(?:\d|одн[аио]|две|три|четыре) спальн\S*|(?<![\p{L}\d])(?:\d|ein|zwei|drei|vier|fünf) ?(?:schlaf)?zimmer\S*/gu, " ");

  // Budget: "от 100 до 200 тысяч", "до 150к", "до 1,2 млн", "бюджет 150 000", "100-200 тыс".
  const range = text.match(new RegExp(`(?:(?:от|از|von|zwischen)\\s*)?${NUM}${UNIT}\\s*(?:-|до|تا|bis|und)\\s*${NUM}${UNIT}`, "u"));
  const to = text.match(new RegExp(`(?:до|не дороже|максимум|макс|бюджет\\S*|за|under|up to|bis(?: zu)?|unter|höchstens|maximal|max|budget|تا|زیر|حداکثر|بودجه)\\s*${NUM}${UNIT}`, "u"));
  const from = text.match(new RegExp(`(?:от|дороже|from|over|ab|über|mindestens|از|بالای)\\s*${NUM}${UNIT}`, "u"));
  if (range && /от|از|-|von|zwischen|bis/.test(range[0])) {
    const unit = range[2] ?? range[4];
    r.priceFrom = amount(range[1], range[2] ?? unit);
    r.priceTo = amount(range[3], range[4] ?? unit);
  } else {
    if (to) r.priceTo = amount(to[1], to[2]);
    if (from) r.priceFrom = amount(from[1], from[2]);
  }
  const sane = (n?: number) => (n && n >= 10_000 && n <= 100_000_000 ? n : undefined);
  r.priceFrom = sane(r.priceFrom);
  r.priceTo = sane(r.priceTo);
  if (r.priceFrom && r.priceTo && r.priceFrom > r.priceTo) [r.priceFrom, r.priceTo] = [r.priceTo, r.priceFrom];

  // Place: a district also gives its city. Short names (Оба) count only as a whole word.
  for (const d of v.districts) {
    const hit = stems(d.forms).some((s) => (s.length <= 3 ? shortName(input, s) : startsWord(text, s)));
    if (hit) { r.district = d.slug; r.city = d.city; break; }
  }
  if (!r.city) {
    for (const c of v.cities) {
      if ([...stems(c.forms), ...(CITY_EXTRA[c.slug] ?? [])].some((s) => startsWord(text, s))) { r.city = c.slug; break; }
    }
  }

  for (const t of v.types) {
    if (TYPE_RX[t.slug]?.test(text)) { r.type = t.slug; break; }
  }
  for (const f of v.features) {
    if (FEATURE_RX[f.slug]?.test(text)) r.features.push(f.slug);
  }
  if (r.features.includes("cheap") && r.features.includes("luxury")) r.features = r.features.filter((f) => f !== "cheap");

  const city = v.cities.find((c) => c.slug === r.city);
  const district = v.districts.find((d) => d.slug === r.district && d.city === r.city);
  if (city) r.chips.push({ key: "city", label: city.label });
  if (district) r.chips.push({ key: "district", label: district.label });
  const type = v.types.find((t) => t.slug === r.type);
  if (type) r.chips.push({ key: "type", label: type.label });
  if (r.rooms !== undefined) r.chips.push({ key: "rooms", label: r.rooms === 0 ? trIn(lang, "Студия", "Studio") : `${r.rooms}+1` });
  if (r.priceFrom || r.priceTo) {
    const label = r.priceFrom && r.priceTo ? `${fmt(r.priceFrom, lang)} – ${fmt(r.priceTo, lang)}` : r.priceTo ? `${trIn(lang, "до", "up to")} ${fmt(r.priceTo, lang)}` : `${trIn(lang, "от", "from")} ${fmt(r.priceFrom!, lang)}`;
    r.chips.push({ key: "price", label });
  }
  for (const f of r.features) r.chips.push({ key: `f:${f}`, label: v.features.find((x) => x.slug === f)!.label });
  return r;
}

/** The result without the chips the visitor removed. */
export function withoutChips(r: AiResult, off: Set<ChipKey>): AiResult {
  const out: AiResult = { ...r, features: r.features.filter((f) => !off.has(`f:${f}`)), chips: r.chips.filter((c) => !off.has(c.key)) };
  if (off.has("city")) { out.city = undefined; out.district = undefined; out.chips = out.chips.filter((c) => c.key !== "district"); }
  if (off.has("district")) out.district = undefined;
  if (off.has("type")) out.type = undefined;
  if (off.has("rooms")) out.rooms = undefined;
  if (off.has("price")) { out.priceFrom = undefined; out.priceTo = undefined; }
  return out;
}

const LANDING_BUDGETS = [100_000, 150_000, 200_000];
const roomsSlug = (n: number) => (n === 1 ? "1-bedroom" : `${n}-bedrooms`);

/**
 * The catalogue address: the clean landing for as much as it can say (city/district/type/feature),
 * the rest as GET filters, which never make indexable pages.
 */
export function requestHref(r: AiResult, v: AiVocab, lang = "ru") {
  const params = new URLSearchParams();
  // Exclusives have a landing across all types; with a type or another feature they become one more condition.
  const only = r.features.includes("exclusive");
  if (only && !r.type && r.features.length === 1) {
    if (r.rooms !== undefined) params.set("rooms", String(r.rooms));
    if (r.priceFrom) params.set("price_from", String(r.priceFrom));
    if (r.priceTo) params.set("price_to", String(r.priceTo));
    return `/${lang}/turkey/${[r.city, r.city && r.district, "sale", "exclusive"].filter(Boolean).map((p) => `${p}/`).join("")}${params.size ? `?${params}` : ""}`;
  }
  const type = r.type ?? (r.features.length || r.rooms !== undefined || r.priceTo ? "apartments" : undefined);
  const residential = v.types.find((t) => t.slug === type)?.residential ?? false;
  const features = r.features.filter((f) => f !== "exclusive");
  let feat: string | undefined = type ? features.shift() : undefined;
  if (!feat && residential && r.rooms && r.rooms <= 4) feat = roomsSlug(r.rooms);
  else if (r.rooms !== undefined) params.set("rooms", String(r.rooms));
  if (!feat && residential && r.priceTo && !r.priceFrom && LANDING_BUDGETS.includes(r.priceTo)) feat = `price-to-${r.priceTo}`;
  else {
    if (r.priceFrom) params.set("price_from", String(r.priceFrom));
    if (r.priceTo) params.set("price_to", String(r.priceTo));
  }
  if (only) features.push("exclusive");
  if (features.length) params.set("tags", features.join(","));
  const parts = [r.city, r.city && r.district, type && "sale", type, type && feat].filter(Boolean);
  const path = `/${lang}/turkey/${parts.map((p) => `${p}/`).join("")}`;
  return params.size ? `${path}?${params}` : path;
}
