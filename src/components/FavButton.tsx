"use client";
import Link from "next/link";
import { useState } from "react";
import { routes } from "@/lib/routes";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";
import { toggleFav, useFavs } from "@/lib/favs";

export function Heart({ filled = false, size = 18 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden>
      <path d="M12 20.5s-7.5-4.9-7.5-10.4A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.7c0 5.5-7.5 10.4-7.5 10.4z" />
    </svg>
  );
}

/** ♡ over a card photo, or the "В избранное" pill on an object page. */
export default function FavButton({ id, variant = "card" }: { id: number; variant?: "card" | "page" }) {
  const on = useFavs().includes(id);
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  // Pop only after a click, not for hearts that are already on when the page loads.
  const [clicked, setClicked] = useState(false);
  if (variant === "page") {
    return (
      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-2">
        <button type="button" aria-pressed={on} onClick={() => toggleFav(id)}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold ring-1 transition-[color,background-color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] ${on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-brand-500 ring-brand-500/25 hover:ring-brand-500/60"}`}>
          <Heart filled={on} />{on ? t("В избранном", "Saved") : t("В избранное", "Save")}
        </button>
        {on && <Link href={routes(lang).favorites} className="text-sm font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{t("Сравнить с другими", "Compare with others")}</Link>}
      </span>
    );
  }
  return (
    <button type="button" aria-pressed={on} aria-label={on ? t(`Убрать объект ID ${id} из избранного`, `Remove property ID ${id} from favourites`) : t(`Добавить объект ID ${id} в избранное`, `Add property ID ${id} to favourites`)} onClick={() => { setClicked(true); toggleFav(id); }}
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
  return (
    <Link href={routes(lang).favorites} aria-label={n ? `${label}: ${n}` : label}
      className="relative flex h-10 min-w-10 items-center justify-center gap-2 rounded-full bg-white text-brand-500 ring-1 ring-line transition-colors duration-150 hover:text-[#e0475b] xl:px-4">
      <Heart filled={n > 0} size={17} />
      <span className="hidden text-sm font-bold xl:inline">{n > 1 ? trIn(lang, "Сравнить", "Compare") : label}</span>
      {n > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-sky px-1 text-[11px] font-bold tabular-nums text-ink">{n}</span>}
    </Link>
  );
}
