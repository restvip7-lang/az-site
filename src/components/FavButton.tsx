"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { routes } from "@/lib/routes";
import { trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { toggleFav, useFavs } from "@/lib/favs";
import { track } from "@/lib/track";

const HEART = "M12 20.5s-7.5-4.9-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.5-7.5 10.4-7.5 10.4z";
const LANDED = "azpo:fav-landed";

export function Heart({ filled = false, size = 18 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
      <path d={HEART} />
    </svg>
  );
}

/** A saved object's heart flies to the counter in the header, which shows where saved objects are kept. */
function flyToHeader(from: HTMLElement) {
  const landed = () => dispatchEvent(new Event(LANDED));
  const to = document.querySelector("[data-fav-target]");
  const a = from.getBoundingClientRect();
  const b = to?.getBoundingClientRect();
  if (!b || !b.width || b.bottom < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return landed();
  const x = document.createElement("span");
  const y = document.createElement("span");
  x.style.cssText = `position:fixed;left:${a.left + a.width / 2 - 9}px;top:${a.top + a.height / 2 - 9}px;z-index:70;pointer-events:none`;
  y.style.cssText = "display:block;color:#e0475b";
  y.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${HEART}"/></svg>`;
  x.append(y);
  document.body.append(x);
  const opts = { duration: 650, fill: "forwards" as const };
  // Up quickly and sideways later: the heart flies on an arc, not a straight line.
  x.animate([{ transform: "translateX(0)" }, { transform: `translateX(${b.left + b.width / 2 - a.left - a.width / 2}px)` }], { ...opts, easing: "cubic-bezier(0.55, 0, 1, 0.45)" });
  y.animate([{ transform: "translateY(0) scale(1)" }, { transform: `translateY(${b.top + b.height / 2 - a.top - a.height / 2}px) scale(0.7)` }], { ...opts, easing: "cubic-bezier(0, 0.55, 0.45, 1)" })
    .finished.then(() => { x.remove(); landed(); }, () => x.remove());
}

/** ♡ over a card photo, or the "В избранное" pill on an object page. */
export default function FavButton({ id, variant = "card" }: { id: number; variant?: "card" | "page" }) {
  const on = useFavs().includes(id);
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  // Pop only after a click, not for hearts that are already on when the page loads.
  const [clicked, setClicked] = useState(false);
  if (variant === "page") {
    return (
      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" aria-pressed={on} onClick={(e) => { if (!on) { flyToHeader(e.currentTarget); track("favorite_add", { id }); } toggleFav(id); }}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold ring-1 transition-[color,background-color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] ${on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-brand-500 ring-brand-500/25 hover:ring-brand-500/60"}`}>
          <Heart filled={on} />{on ? t("В избранном", "Saved") : t("В избранное", "Save")}
        </button>
        {on && <Link href={routes(lang).favorites} className="text-sm font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{t("Сравнить с другими", "Compare with others")}</Link>}
      </span>
    );
  }
  return (
    <button type="button" aria-pressed={on} aria-label={on ? t(`Убрать объект ID ${id} из избранного`, `Remove property ID ${id} from favourites`, { fa: `حذف ملک ID ${id} از علاقه‌مندی‌ها`, de: `Immobilie ID ${id} von der Merkliste entfernen` }) : t(`Добавить объект ID ${id} в избранное`, `Add property ID ${id} to favourites`, { fa: `افزودن ملک ID ${id} به علاقه‌مندی‌ها`, de: `Immobilie ID ${id} auf die Merkliste setzen` })} onClick={(e) => { setClicked(true); if (!on) { flyToHeader(e.currentTarget); track("favorite_add", { id }); } toggleFav(id); }}
      className={`flex h-10 w-10 items-center justify-center rounded-full shadow-[0_4px_14px_-6px_rgb(22_52_87/0.6)] backdrop-blur transition-[color,background-color,scale] duration-150 ease-out active:scale-90 ${on ? "bg-white text-[#e0475b]" : "bg-white/85 text-brand-500 hover:bg-white hover:text-[#e0475b]"}`}>
      <span className={on && clicked ? "flex animate-pop motion-reduce:animate-none" : "flex"}><Heart filled={on} /></span>
    </button>
  );
}

/** Heart with a counter in the header. */
export function FavLink() {
  const n = useFavs().length;
  const lang = useLang();
  const label = trIn(lang, "Избранное", "Favourites");
  // The counter jumps when a flying heart lands on it.
  const [bump, setBump] = useState(0);
  useEffect(() => {
    const on = () => setBump((v) => v + 1);
    addEventListener(LANDED, on);
    return () => removeEventListener(LANDED, on);
  }, []);
  return (
    <Link href={routes(lang).favorites} aria-label={n ? `${label}: ${n}` : label} data-fav-target
      className="relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-white text-brand-500 ring-1 ring-line transition-colors duration-150 hover:text-[#e0475b] xl:px-4">
      <Heart filled={n > 0} size={17} />
      <span className="hidden text-sm font-bold xl:inline">{n > 1 ? trIn(lang, "Сравнить", "Compare") : label}</span>
      {n > 0 && <span key={bump} className={`${bump ? "animate-pop" : ""} absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sky px-1 text-[11px] font-bold tabular-nums text-ink`}>{n}</span>}
    </Link>
  );
}
