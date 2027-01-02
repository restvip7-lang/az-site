// What does not change with the catalogue: where a district is, how far it is by car (Google Maps, 28.12.2026, no traffic) and its shore.
import { curLang } from "../lang";
import type { AreaShape } from "./map";
import type { AreaSlug } from "./slugs";

/** When the facts and distances of the guides were last checked. */
export const AREAS_CHECKED = "2026-12-28";

export type Beach = "sand" | "pebble" | "rocks" | "none";
/** yes: stops inside the district; near: a line passes beside it. */
export type Tram = "yes" | "near" | "no";
export interface Way { km: number; min: number }

export interface AreaData {
  slug: AreaSlug;
  name: [ru: string, ruIn: string, en: string, fa: string];
  /** Its page in the catalogue; `quarter` narrows the objects to a part of a municipality (lib/api quarterOf). */
  place: { city: string; district?: string };
  quarter?: "lara" | "altintas";
  /** Objects of these parts have a row of their own. */
  without?: "lara";
  shapes: AreaShape[];
  /** Drawn softly around the district: the municipality it belongs to. */
  around?: AreaShape;
  /** Part of the map shown on the page of the district: x, y, width (the height follows from the frame). */
  view: [x: number, y: number, w: number];
  /** Name on the map, with the end of a leader line for the small districts. */
  label: [x: number, y: number];
  line?: [x: number, y: number];
  sea: number;
  beach: Beach;
  /** From Kaleiçi, the old town. */
  centre: Way;
  airport: Way;
  tram: Tram;
  /** Residents of the municipality at the end of 2025. */
  people?: number;
}

export const AREAS: AreaData[] = [
  {
    slug: "konyaalti", name: ["Коньяалты", "Коньяалты", "Konyaaltı", "کنیالتی"], place: { city: "antalya", district: "konyaalti" },
    shapes: ["konyaalti"], view: [150, 215, 420], label: [196, 392],
    sea: 0, beach: "pebble", centre: { km: 10, min: 20 }, airport: { km: 22, min: 25 }, tram: "no", people: 196_079,
  },
  {
    slug: "muratpasa", name: ["Муратпаша", "Муратпаше", "Muratpaşa", "مرادپاشا"], place: { city: "antalya", district: "muratpasa" }, without: "lara",
    shapes: ["muratpasa"], view: [290, 180, 330], label: [392, 462], line: [420, 322],
    sea: 0, beach: "rocks", centre: { km: 0, min: 0 }, airport: { km: 15, min: 25 }, tram: "yes", people: 509_444,
  },
  {
    slug: "lara", name: ["Лара", "Ларе", "Lara", "لارا"], place: { city: "antalya", district: "muratpasa" }, quarter: "lara",
    shapes: ["lara"], around: "muratpasa", view: [335, 190, 345], label: [520, 432], line: [520, 355],
    sea: 0, beach: "sand", centre: { km: 7, min: 17 }, airport: { km: 14, min: 23 }, tram: "no",
  },
  {
    slug: "altintas", name: ["Алтынташ", "Алтынташе", "Altıntaş", "آلتین‌تاش"], place: { city: "antalya", district: "aksu" }, quarter: "altintas",
    shapes: ["altintas"], around: "aksu", view: [420, 150, 330], label: [606, 262], line: [552, 296],
    sea: 9, beach: "none", centre: { km: 18, min: 28 }, airport: { km: 6, min: 10 }, tram: "near", people: 82_560,
  },
  {
    slug: "kepez", name: ["Кепез", "Кепезе", "Kepez", "کپز"], place: { city: "antalya", district: "kepez" },
    shapes: ["kepez"], view: [230, 60, 400], label: [405, 142],
    sea: 12, beach: "none", centre: { km: 5, min: 12 }, airport: { km: 12, min: 13 }, tram: "yes", people: 629_479,
  },
  {
    slug: "dosemealti", name: ["Дёшемеалты", "Дёшемеалты", "Döşemealtı", "دوشمه‌آلتی"], place: { city: "antalya", district: "dosemealti" },
    shapes: ["dosemealti"], view: [90, 30, 470], label: [246, 152],
    sea: 24, beach: "none", centre: { km: 26, min: 35 }, airport: { km: 34, min: 35 }, tram: "no", people: 90_572,
  },
  {
    slug: "kemer", name: ["Кемер", "Кемере", "Kemer", "کمر"], place: { city: "antalya", district: "kemer" },
    shapes: ["kemer"], view: [60, 275, 640], label: [160, 640],
    sea: 0, beach: "pebble", centre: { km: 52, min: 52 }, airport: { km: 60, min: 55 }, tram: "no", people: 50_436,
  },
  {
    slug: "belek", name: ["Белек", "Белеке", "Belek", "بلک"], place: { city: "belek" },
    shapes: ["belek"], around: "serik", view: [480, 170, 500], label: [800, 438], line: [800, 372],
    sea: 0, beach: "sand", centre: { km: 43, min: 47 }, airport: { km: 33, min: 32 }, tram: "no",
  },
];

export const areaData = (slug: AreaSlug) => AREAS.find((a) => a.slug === slug)!;
export const areaName = (a: AreaData) => a.name[{ ru: 0, en: 2, fa: 3, de: 2 }[curLang()]];
/** "в Ларе", "in Lara" */
export const areaIn = (a: AreaData) => ({ ru: `в ${a.name[1]}`, en: `in ${a.name[2]}`, fa: `در ${a.name[3]}`, de: `in ${a.name[2]}` })[curLang()];
