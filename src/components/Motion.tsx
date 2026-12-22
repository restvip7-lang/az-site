"use client";
import { useEffect } from "react";

/*
 * Switches on the site's motion (rules in globals.css): marks `.reveal` and `[data-hl]` blocks with data-in="a"
 * when the visitor reaches them, so they play once, in reading order; counts `[data-count]` numbers up.
 * `data-once="key"` plays a highlight once per visit; `data-after="half"` waits until half the page is read.
 * With reduced motion turned on in the system nothing is switched on and everything stays still.
 */
const SEL = ".reveal, [data-hl], [data-count]";
const STEP = 70;

function byPosition(a: Element, b: Element) {
  const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
  return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left;
}

/** A row of cards that scrolls sideways on a phone: it appears as a whole, not card by card while swiping. */
function rowOf(el: Element) {
  for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) {
    const o = getComputedStyle(p).overflowX;
    if (o === "auto" || o === "scroll") return p;
  }
  return null;
}

function numberIn(text: string) {
  const m = text.match(/\d[\d\s\u00a0]*\d|\d/);
  return m ? { raw: m[0], value: Number(m[0].replace(/\D/g, "")), grouped: /\s/.test(m[0]) } : null;
}

function countUp(el: HTMLElement, text: string) {
  const n = numberIn(text);
  if (!n || n.value < 10) return;
  const format = (v: number) => text.replace(n.raw, n.grouped ? v.toLocaleString("ru-RU") : String(v));
  const start = performance.now();
  const frame = (now: number) => {
    const p = Math.min(1, (now - start) / 1100);
    el.textContent = format(Math.round(n.value * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function playedOnce(key: string) {
  try {
    if (sessionStorage.getItem(`hl:${key}`)) return true;
    sessionStorage.setItem(`hl:${key}`, "1");
  } catch { /* private mode: play it */ }
  return false;
}

export default function Motion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const counts = new WeakMap<Element, string>();
    const waiting = new Set<HTMLElement>();

    const play = (el: HTMLElement, k: number) => {
      if (el.dataset.once && playedOnce(el.dataset.once)) { el.dataset.in = ""; return; }
      if (el.classList.contains("reveal")) el.style.setProperty("--d", `${Math.min(k, 6) * STEP}ms`);
      const text = counts.get(el);
      if (text !== undefined) countUp(el, text);
      el.dataset.in = "a";
    };

    const io = new IntersectionObserver((entries) => {
      const now = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement).sort(byPosition);
      let k = 0;
      for (const el of now) {
        if (el.dataset.in !== undefined) continue;
        io.unobserve(el);
        if (el.dataset.after === "half") { waiting.add(el); continue; }
        if (!el.classList.contains("reveal")) { play(el, 0); continue; }
        const row = rowOf(el);
        const group = row ? [...row.querySelectorAll<HTMLElement>(".reveal")].filter((x) => x.dataset.in === undefined) : [el];
        for (const x of group) { io.unobserve(x); play(x, k++); }
      }
      if (waiting.size) onScroll();
    }, { rootMargin: "0px 0px -6% 0px" });

    // Highlights that wait until the visitor has read half of a long page.
    const onScroll = () => {
      const doc = document.documentElement;
      if (doc.scrollHeight < innerHeight * 2.5 || scrollY < (doc.scrollHeight - innerHeight) / 2) return;
      waiting.forEach((el) => play(el, 0));
      waiting.clear();
    };

    const watch = (el: HTMLElement, onScreen: boolean) => {
      if (el.dataset.in !== undefined) return;
      const isCount = el.dataset.count !== undefined;
      // What is already on screen when the page wakes up stays as it is, so nothing blinks.
      if (onScreen && !el.dataset.hl) { el.dataset.in = ""; return; }
      if (isCount) { counts.set(el, el.textContent ?? ""); const n = numberIn(el.textContent ?? ""); if (n && n.value >= 10) el.textContent = (el.textContent ?? "").replace(n.raw, "0"); }
      io.observe(el);
    };
    const visible = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };

    document.querySelectorAll<HTMLElement>(SEL).forEach((el) => watch(el, visible(el)));
    document.documentElement.dataset.motion = "";

    // Blocks that arrive later (next page, new filter results) appear by the same rule.
    const mo = new MutationObserver((list) => {
      for (const m of list) m.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches(SEL)) watch(node, false);
        node.querySelectorAll<HTMLElement>(SEL).forEach((el) => watch(el, false));
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); mo.disconnect(); removeEventListener("scroll", onScroll); };
  }, []);
  return null;
}
