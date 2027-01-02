// The visitor's answer about cookies, kept in this browser. "all": every counter; "metrika": Yandex Metrika without
// session recording; "necessary": no counters at all. No answer yet: the banner is shown and Metrika already works,
// but on German pages nothing starts before a yes (§ 25 TDDDG, GDPR).
const KEY = "azpo_consent";
/** Set with "all" when the banner named Google Analytics too. */
const GOOGLE_KEY = "azpo_consent_google";
export type Choice = "all" | "metrika" | "necessary";

/** Pages in this language start no counter, no chat and keep no source until the visitor agrees. */
export const asksFirst = (lang: string) => lang === "de";

/** May Yandex Metrika run after this answer (null: none yet)? */
export const metrikaAllowed = (c: Choice | null, lang: string) => c === "all" || c === "metrika" || (c === null && !asksFirst(lang));

export function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "metrika" || v === "necessary" ? v : null;
  } catch {
    return null;
  }
}

export function agreedToGoogle(): boolean {
  try {
    return localStorage.getItem(GOOGLE_KEY) === "1";
  } catch {
    return false;
  }
}

/** After a refusal: removes what the counters left in this browser. */
export function forgetCounters() {
  try {
    const root = location.hostname.split(".").slice(-2).join(".");
    for (const c of document.cookie.split("; ")) {
      const name = c.split("=")[0];
      if (!/^(_ym|_ga|_gcl|_gid|_?tmr)/.test(name)) continue;
      for (const domain of ["", `; domain=${location.hostname}`, `; domain=.${root}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
    }
    for (const k of Object.keys(localStorage)) if (/^(_ym|azpo_src$)/.test(k)) localStorage.removeItem(k);
  } catch {}
}

export function saveChoice(c: Choice, google = false) {
  try {
    localStorage.setItem(KEY, c);
    if (c === "all" && google) localStorage.setItem(GOOGLE_KEY, "1");
    else localStorage.removeItem(GOOGLE_KEY);
  } catch {}
}
