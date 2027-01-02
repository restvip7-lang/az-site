import { describe, expect, it } from "vitest";
import { OFFICE_HOURS } from "@/lib/contacts";
import { GER_CHECKED, GER_CITIES, GER_PLACES, GER_YEARS } from "@/lib/germany";
import { ASK_TALK, ASK_TOPICS, ASK_VIA, GER_CALL_HOURS, gerAhead, gerAsk, gerSaid, type GerTalk, type GerTopic, type GerVia } from "@/lib/germany/ask";
import { deText, type GerCtx } from "@/lib/germany/de";
import { ruText } from "@/lib/germany/ru";
import { gerSources } from "@/lib/germany/sources";
import { langHref } from "@/lib/i18n";
import { routes } from "@/lib/routes";

/** Every text of a value with the way to it; functions are called with numbers. */
function texts(v: unknown, at = ""): [string, string][] {
  if (typeof v === "string") return [[at, v]];
  if (typeof v === "function") return texts(v(1, 2), at);
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => texts(x, `${at}/${k}`));
  return [];
}

describe("page for buyers from Germany", () => {
  it("exists in German and in Russian", () => {
    expect(langHref(routes("de").germany, "ru")).toBe("/ru/germany/");
    expect(langHref(routes("ru").germany, "de")).toBe("/de/germany/");
    expect(langHref(routes("de").germany, "en")).toBe("/en/");
  });
  it("adds up the homes bought", () => {
    expect(GER_PLACES.antalya + GER_PLACES.istanbul + GER_PLACES.other).toBe(GER_YEARS[GER_YEARS.length - 1][1]);
  });
  it("lists the cities from the most flights", () => {
    const week = GER_CITIES.map((c) => c.week);
    expect(week).toEqual([...week].sort((a, b) => b - a));
  });
  it("offers calls within the office hours, winter and summer", () => {
    const week = OFFICE_HOURS[0];
    for (const day of ["2027-01-15", "2027-07-15"]) {
      const ahead = gerAhead(new Date(`${day}T10:00:00Z`));
      expect(ahead).toBe(day.includes("-01-") ? 2 : 1);
      expect(GER_CALL_HOURS[0][0] + ahead).toBeGreaterThanOrEqual(parseInt(week.opens));
      expect(GER_CALL_HOURS[GER_CALL_HOURS.length - 1][1] + ahead).toBeLessThanOrEqual(parseInt(week.closes));
    }
  });
  it("tells the manager what to answer, in which language and when", () => {
    expect(gerAsk({ topics: ["tax", "home"], via: "call", talk: "en", hours: [8, 11] }, 2)).toBe("Покупатель из Германии; язык: английский; вопросы: Выбор квартиры, Налоги и наследство; позвонить с 8 до 11 по Германии (в Турции 10–13)");
    expect(gerAsk({ topics: [], via: "whatsapp" }, 2)).toBe("Покупатель из Германии; ответить в WhatsApp");
    const all = Object.keys(ASK_TOPICS) as GerTopic[];
    for (const via of Object.keys(ASK_VIA) as GerVia[]) for (const talk of Object.keys(ASK_TALK) as GerTalk[])
      expect(gerAsk({ topics: all, via, talk, hours: [11, 14] }, 2).length).toBeLessThanOrEqual(200);
    expect(gerSaid(["money"], "de")).toBe("Immobilien in der Türkei, Überweisung");
  });
  it("says the same in both languages and leaves no empty places", () => {
    const empty = (lang: "de" | "ru") => new Proxy({ lang } as unknown as GerCtx, { get: (_, k) => (k === "lang" ? lang : "") });
    const [de, ru] = [texts(deText(empty("de"))), texts(ruText(empty("ru")))];
    expect(ru.map(([at]) => at)).toEqual(de.map(([at]) => at));
    for (const [at, s] of [...de, ...ru]) expect(s, at).not.toMatch(/undefined|NaN|null/);
    for (const [at, s] of de) expect(s, at).not.toMatch(/[А-Яа-яЁё]/);
  });
  it("names a source for every rule and the day they were checked", () => {
    expect(gerSources.every((s) => s.url?.startsWith("https://"))).toBe(true);
    expect(GER_CHECKED).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});
