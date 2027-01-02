"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getFavs, useFavs } from "@/lib/favs";
import { routes } from "@/lib/routes";
import { useLang, useTr } from "@/lib/use-lang";
import { Heart } from "./FavButton";

/** After a heart is pressed: "Добавлено в избранное" with the way to the comparison, for a few seconds. */
export default function FavToast() {
  const favs = useFavs();
  const lang = useLang();
  const t = useTr();
  const path = usePathname();
  const prev = useRef<number | null>(null);
  const [shown, setShown] = useState<{ n: number; key: number } | null>(null);

  useEffect(() => {
    const n = favs.length;
    // What the page loaded with is not a click. The first render shows the server's empty list,
    // so start from what is stored, or every page opened with favourites would show the toast.
    if (prev.current !== null && n > prev.current) setShown({ n, key: Date.now() });
    prev.current = prev.current === null ? Math.max(n, getFavs().length) : n;
  }, [favs]);
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setShown(null), 5000);
    return () => clearTimeout(timer);
  }, [shown]);

  if (!shown || path.includes("/favorites")) return null;
  const href = routes(lang).favorites;
  return (
    <div role="status" key={shown.key} className="fixed inset-x-3 bottom-[calc(104px+env(safe-area-inset-bottom))] z-50 mx-auto flex max-w-md animate-rise items-center gap-3 rounded-full bg-ink py-2 ps-4 pe-2 text-sm text-white shadow-[0_18px_40px_-16px_rgb(0_0_0/0.6)] lg:bottom-8">
      <span className="text-[#ff6b81]"><Heart filled size={18} /></span>
      <span className="min-w-0 flex-1 truncate font-bold">{t(`В избранном: ${shown.n}`, `Saved: ${shown.n}`, { fa: `ذخیره شد: ${shown.n}`, de: `Gemerkt: ${shown.n}` })}</span>
      <Link href={href} className="shrink-0 rounded-full bg-white px-4 py-2 font-bold text-ink transition-colors hover:bg-sky">
        {shown.n >= 2 ? t("Сравнить", "Compare") : t("Открыть", "Open")}
      </Link>
    </div>
  );
}
