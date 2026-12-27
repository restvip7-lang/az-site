// The two sales offices. A lead goes to the head of sales of the office its city belongs to, who gives it to a manager.

/** `who`: the head's name until one is chosen in «Настройки → Битрикс24». */
export const OFFICES = [
  { id: "alanya", name: "Алания", head: "РОП Алании", who: "", cities: ["alanya"], words: /алани|alanya/i },
  { id: "antalya", name: "Анталия", head: "РОП Анталии", who: "Акиф Бахтияр", cities: ["antalya", "belek"], words: /антали|antalya|белек|belek/i },
] as const;
export type Office = (typeof OFFICES)[number]["id"];
export const isOffice = (v: unknown): v is Office => OFFICES.some((o) => o.id === v);
export const headOf = (office: Office) => OFFICES.find((o) => o.id === office)!.head;
/** The head's name; the post only while nobody is named. */
export const headName = (office: Office) => OFFICES.find((o) => o.id === office)!.who || headOf(office);

/** The office of a city's slug; null for the cities without one: the heads take those in turn. */
export const officeOfCity = (city?: string | null): Office | null =>
  OFFICES.find((o) => (o.cities as readonly string[]).includes(city ?? ""))?.id ?? null;

/** The office a lead's page or subject names: /ru/turkey/alanya/…, «Квартиры в Анталии». A text about both names neither. */
export function officeOfLead(lead: { page?: string | null; context?: string | null }): Office | null {
  const city = lead.page?.match(/^\/(?:ru|en)\/turkey\/([a-z-]+)\//)?.[1];
  const byPage = officeOfCity(city);
  if (byPage) return byPage;
  const named = OFFICES.filter((o) => o.words.test(lead.context ?? ""));
  return named.length === 1 ? named[0].id : null;
}

/** The object a lead is about, by its number in the subject («объекта ID 147») or in the page's address (…/az00147/). */
export function objectOfLead(lead: { page?: string | null; context?: string | null }): number | null {
  const n = lead.context?.match(/объекта? ID (\d{1,7})/)?.[1] ?? lead.page?.match(/\/(?:az0*|id)(\d{1,7})\/?$/)?.[1];
  return n ? Number(n) : null;
}
