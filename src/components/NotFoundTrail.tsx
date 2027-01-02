"use client";
// What visitors do after the 404 page, as goals: «not_found» when it opens, «not_found_next» when the same tab gets
// to a real page of the site, «not_found_exclusive» when that was an exclusive. The 404 page leaves a note in
// sessionStorage and the next page reads it: this also works for the search form, which loads a new page.
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { hostOf, intlUrl, ruUrl } from "@/lib/domains";
import { track } from "@/lib/track";

const KEY = "azpo_404";
/** The 404 address and the part of the page used to leave it ("other": back button, typed address). */
type Note = { page: string; via: string };

const keep = (n: Note) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(n));
  } catch {}
};
function take(): Note | null {
  try {
    const n = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Note | null;
    if (!n || n.page === location.pathname || document.querySelector("[data-not-found]")) return null;
    sessionStorage.removeItem(KEY);
    return n;
  } catch {
    return null;
  }
}

function next({ page, via }: Note, to: string) {
  track("not_found_next", { page, via, to });
  if (via === "exclusive") track("not_found_exclusive", { page, to });
}

const viaOf = (el: Element) =>
  el.closest<HTMLElement>("[data-nf]")?.dataset.nf ?? (el.closest("header") ? "menu" : el.closest("footer") ? "footer" : "other");

/** Stands on the 404 page. */
export function NotFoundGoals() {
  useEffect(() => {
    const page = location.pathname;
    track("not_found", { page, ref: document.referrer.split(/[?#]/)[0] });
    keep({ page, via: "other" });
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!a || e.button > 1 || ![location.hostname, hostOf(ruUrl()), hostOf(intlUrl())].includes(a.hostname) || a.pathname === page) return;
      const note = { page, via: viaOf(a) };
      // A new tab or the other domain does not see the note.
      if (e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey || a.target === "_blank" || a.hostname !== location.hostname) next(note, a.pathname);
      else keep(note);
    };
    const onSubmit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (form.method === "get") keep({ page, via: viaOf(form) });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);
  return null;
}

/** Stands on every page. */
export default function NotFoundTrail() {
  const path = usePathname();
  useEffect(() => {
    const note = take();
    if (note) next(note, location.pathname);
  }, [path]);
  return null;
}
