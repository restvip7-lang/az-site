// The visitor's answer about cookies, kept in this browser. "all": every counter; "metrika": Yandex Metrika without
// session recording; "necessary": no counters at all. No answer yet: the banner is shown and Metrika already works.
const KEY = "azpo_consent";
export type Choice = "all" | "metrika" | "necessary";

export function readChoice(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "metrika" || v === "necessary" ? v : null;
  } catch {
    return null;
  }
}

export function saveChoice(c: Choice) {
  try {
    localStorage.setItem(KEY, c);
  } catch {}
}
