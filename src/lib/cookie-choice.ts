// The visitor's answer about cookies, kept in this browser. "all": every counter; "metrika": Yandex Metrika without
// session recording; "necessary": no counters at all. No answer yet: the banner is shown and Metrika already works.
const KEY = "azpo_consent";
/** Set with "all" when the banner named Google Analytics too. */
const GOOGLE_KEY = "azpo_consent_google";
export type Choice = "all" | "metrika" | "necessary";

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

export function saveChoice(c: Choice, google = false) {
  try {
    localStorage.setItem(KEY, c);
    if (c === "all" && google) localStorage.setItem(GOOGLE_KEY, "1");
    else localStorage.removeItem(GOOGLE_KEY);
  } catch {}
}
