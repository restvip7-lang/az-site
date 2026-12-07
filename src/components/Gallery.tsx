"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { trIn } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

/** Drawn chevrons: the ‹ › glyphs sit off-centre in a circle (font metrics), an SVG centres exactly. */
function Chevron({ dir, size = 20 }: { dir: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "left" ? "M14.5 6 8.5 12l6 6" : "M9.5 6l6 6-6 6"} />
    </svg>
  );
}

function Cross() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const lang = useLang();
  const t = (ru: string, en: string) => trIn(lang, ru, en);
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const [touchX, setTouchX] = useState<number | null>(null);
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => setTouchX(e.touches[0].clientX),
    onTouchEnd: (e: React.TouchEvent) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      setTouchX(null);
    },
  };
  const n = images.length;
  const mosaic = n >= 5;
  const arrow = "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-[0_4px_14px_-6px_rgb(22_52_87/0.6)] backdrop-blur transition-[background-color,scale] duration-150 ease-out hover:bg-white active:scale-95";
  const dark = "absolute flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-[background-color] duration-150 hover:bg-white/20";
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [full, go]);
  if (!n) return <div className="aspect-[16/9] rounded-[40px] bg-brand-100" />;
  return (
    <div>
      {/* azpo.ru layout on wide screens: the main photo plus four tiles; on phones a swipeable slider. */}
      <div className={mosaic ? "grid gap-2 lg:h-[480px] lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-2" : ""}>
      <div className={`relative aspect-[4/3] overflow-hidden rounded-[30px] bg-brand-100 sm:aspect-[16/10] sm:rounded-[40px] ${mosaic ? "lg:row-span-2 lg:aspect-auto" : ""}`} {...swipe}>
        <Image
          src={images[i]}
          alt={t(`${title} — фото ${i + 1}`, `${title}, photo ${i + 1}`)}
          fill
          priority={i === 0}
          fetchPriority={i === 0 ? "high" : "auto"}
          sizes={mosaic ? "(max-width: 1024px) 100vw, 560px" : "(max-width: 1024px) 100vw, 860px"}
          className="cursor-zoom-in object-cover"
          onClick={() => setFull(true)}
        />
        <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">{i + 1} / {n}</span>
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={t("Назад", "Previous")} className={`${arrow} left-3`}><Chevron dir="left" /></button>
            <button type="button" onClick={() => go(1)} aria-label={t("Вперёд", "Next")} className={`${arrow} right-3`}><Chevron dir="right" /></button>
          </>
        )}
      </div>
        {mosaic && images.slice(1, 5).map((src, k) => (
          <button key={src + k} type="button" onClick={() => { setI(k + 1); setFull(true); }} aria-label={t(`Открыть фото ${k + 2}`, `Open photo ${k + 2}`)} className="relative hidden overflow-hidden rounded-[40px] bg-brand-100 lg:block">
            <Image src={src} alt="" fill sizes="280px" className="object-cover transition-transform duration-500 hover:scale-105" />
            {k === 3 && n > 5 && <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-2xl font-bold text-white">+{n - 5}</span>}
          </button>
        ))}
      </div>
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
        {images.map((src, k) => (
          <button key={src + k} onClick={() => setI(k)} aria-label={t(`Фото ${k + 1}`, `Photo ${k + 1}`)} className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow] duration-150 ease-out ${k === i ? "ring-brand-500" : "ring-transparent opacity-70 hover:opacity-100"}`}>
            <Image src={src} alt="" width={96} height={64} sizes="96px" fetchPriority="low" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      {full && (
        <div role="dialog" aria-modal="true" aria-label={t("Просмотр фото", "Photo viewer")} className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95" onClick={() => setFull(false)} {...swipe}>
          <div className="relative h-[90vh] w-[95vw]" onClick={(e) => e.stopPropagation()}>
            <Image src={images[i]} alt={t(`${title} — фото ${i + 1}`, `${title}, photo ${i + 1}`)} fill sizes="95vw" quality={85} className="object-contain" />
          </div>
          {n > 1 && (
            <>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={t("Назад", "Previous")} className={`${dark} left-3 top-1/2 -translate-y-1/2 sm:left-5`}><Chevron dir="left" size={26} /></button>
              <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={t("Вперёд", "Next")} className={`${dark} right-3 top-1/2 -translate-y-1/2 sm:right-5`}><Chevron dir="right" size={26} /></button>
            </>
          )}
          <button type="button" onClick={() => setFull(false)} aria-label={t("Закрыть", "Close")} className={`${dark} right-3 top-3 sm:right-5 sm:top-5`}><Cross /></button>
        </div>
      )}
    </div>
  );
}
