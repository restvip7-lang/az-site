import { afterEach, describe, expect, it, vi } from "vitest";
import { asksFirst, forgetCounters, metrikaAllowed } from "@/lib/cookie-choice";
import { LANGS } from "@/lib/langs";

const store = (init: Record<string, string> = {}) => {
  const m: Record<string, string> = { ...init };
  Object.defineProperties(m, { getItem: { value: (k: string) => m[k] ?? null }, setItem: { value: (k: string, v: string) => { m[k] = v; } }, removeItem: { value: (k: string) => { delete m[k]; } } });
  return m;
};
const visit = (init?: Record<string, string>) => {
  const ls = store(init);
  vi.stubGlobal("localStorage", ls);
  vi.stubGlobal("location", { search: "?utm_source=google", pathname: "/de/", hostname: "azpo.com" });
  vi.stubGlobal("document", { referrer: "", cookie: "" });
  return ls;
};
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("consent", () => {
  it("only German pages wait for an answer before Metrika", () => {
    for (const l of LANGS) {
      expect(asksFirst(l), l).toBe(l === "de");
      expect(metrikaAllowed(null, l), l).toBe(l !== "de");
      expect([metrikaAllowed("metrika", l), metrikaAllowed("all", l), metrikaAllowed("necessary", l)], l).toEqual([true, true, false]);
    }
  });
  it("without consent the source stays out of the browser, but goes with a form", async () => {
    const ls = visit();
    const { rememberSource, keepSource, readSource } = await import("@/lib/attribution");
    rememberSource(false);
    expect(Object.keys(ls)).toEqual([]);
    expect(readSource().last?.utm_source).toBe("google");
    keepSource();
    expect(JSON.parse(ls.azpo_src).first.utm_source).toBe("google");
  });
  it("other languages keep the source as before", async () => {
    const ls = visit();
    (await import("@/lib/attribution")).rememberSource();
    expect(JSON.parse(ls.azpo_src).last.utm_source).toBe("google");
  });
  it("a refusal removes what the counters left, and nothing else", () => {
    const ls = visit({ azpo_src: "{}", _ym_uid: "1", azpo_favs: "[1]", azpo_consent: "necessary" });
    forgetCounters();
    expect(Object.keys(ls).sort()).toEqual(["azpo_consent", "azpo_favs"]);
  });
});
