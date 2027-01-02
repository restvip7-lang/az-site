"use client";
import { track } from "@/lib/track";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { dirOf, trIn, type More } from "@/lib/lang";
import { useLang } from "@/lib/use-lang";

/** Drawn chevrons: the ‹ › glyphs sit off-centre in a circle (font metrics), an SVG centres exactly. */
function Chevron({ dir, size = 20 }: { dir: "left" | "right"; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="rtl:-scale-x-100" aria-hidden>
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

function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
    </svg>
  );
}

const MAIN = "(max-width: 640px) 100vw, 640px";

/** Horizontal swipe (and, in the viewer, a downward swipe to close) for touch screens. */
function useSwipe(onSide: (d: 1 | -1) => void, onDown?: () => void) {
  const forward = dirOf(useLang()) === "rtl" ? 1 : -1; // the next photo comes from the side the text runs to
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => { start.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.changedTouches[0].clientX - s.x;
      const dy = e.changedTouches[0].clientY - s.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) onSide(Math.sign(dx) === forward ? 1 : -1);
      else if (onDown && dy > 90) onDown();
    },
  };
}

/**
 * Full-screen photo viewer: arrows, keys (← → Esc), swipe, a counter and a strip of thumbnails.
 * The page under it does not scroll, focus goes to "Закрыть" and back to the photo that opened it.
 */
function Viewer({ images, title, start, onClose }: { images: string[]; title: string; start: number; onClose: () => void }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const n = images.length;
  const [i, setI] = useState(start);
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  const close = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const swipe = useSwipe(go, onClose);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const next = dirOf(lang) === "rtl" ? -1 : 1;
      if (e.key === "ArrowRight") go(next);
      if (e.key === "ArrowLeft") go(-next);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, onClose, lang]);

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-k="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [i]);

  const round = "flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition-colors duration-150 hover:bg-white/20";
  // The current photo and its neighbours are mounted, so the next one is already loaded when the visitor moves on.
  const near = new Set([i, (i + 1) % n, (i - 1 + n) % n]);
  return (
    <div role="dialog" aria-modal="true" aria-label={t("Просмотр фото", "Photo viewer")} className="fixed inset-0 z-[70] flex flex-col bg-[#0b1220] text-white">
      <div className="flex h-16 shrink-0 items-center gap-4 px-4 sm:px-6">
        <span className="text-sm font-bold tabular-nums">{i + 1} / {n}</span>
        <span className="hidden min-w-0 flex-1 truncate text-sm text-white/70 sm:block">{title}</span>
        <button ref={close} type="button" onClick={onClose} aria-label={t("Закрыть", "Close")} className={`${round} ms-auto`}><Cross /></button>
      </div>
      <div className="relative min-h-0 flex-1" {...swipe} onClick={(e) => e.target === e.currentTarget && onClose()}>
        {images.map((src, k) => near.has(k) && (
          <Image
            key={src + k}
            src={src}
            alt={k === i ? t(`${title} — фото ${k + 1}`, `${title}, photo ${k + 1}`, { fa: `${title}، عکس ${k + 1}`, de: `${title}, Foto ${k + 1}` }) : ""}
            fill
            sizes="100vw"
            quality={85}
            loading="eager"
            className={`pointer-events-none object-contain px-2 transition-opacity duration-200 sm:px-20 ${k === i ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={t("Предыдущее фото", "Previous photo")} className={`${round} absolute start-4 top-1/2 hidden -translate-y-1/2 sm:flex`}><Chevron dir="left" size={26} /></button>
            <button type="button" onClick={() => go(1)} aria-label={t("Следующее фото", "Next photo")} className={`${round} absolute end-4 top-1/2 hidden -translate-y-1/2 sm:flex`}><Chevron dir="right" size={26} /></button>
          </>
        )}
      </div>
      {n > 1 && (
        <div ref={strip} className="no-scrollbar flex h-24 shrink-0 items-center gap-2 overflow-x-auto px-4 sm:justify-center-safe sm:px-6">
          {images.map((src, k) => (
            <button key={src + k} data-k={k} type="button" onClick={() => setI(k)} aria-label={t(`Фото ${k + 1}`, `Photo ${k + 1}`, { fa: `عکس ${k + 1}`, de: `Foto ${k + 1}` })} aria-current={k === i}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow] duration-150 ${k === i ? "ring-white" : "opacity-50 ring-transparent hover:opacity-90"}`}>
              <Image src={src} alt="" width={80} height={56} sizes="80px" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Object photos. Wide screens: one large photo and four smaller ones with "Все N фото"; phones: a swipeable
 * photo with a counter. A click on any photo opens it full screen.
 */
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const lang = useLang();
  const t = (ru: string, en: string, more?: More) => trIn(lang, ru, en, more);
  const n = images.length;
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const show = (i: number) => {
    track("gallery_open", { photos: images.length });
    setOpen(i);
  };
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);
  const swipe = useSwipe(go);
  if (!n) return <div className="h-[300px] rounded-[30px] bg-brand-100 sm:h-[460px]" />;

  const mosaic = n >= 5;
  const arrow = "absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-700 shadow-[0_4px_14px_-6px_rgb(22_52_87/0.6)] backdrop-blur transition-[background-color,scale] duration-150 ease-out hover:bg-white active:scale-95";
  const alt = (k: number) => t(`${title} — фото ${k + 1}`, `${title}, photo ${k + 1}`, { fa: `${title}، عکس ${k + 1}`, de: `${title}, Foto ${k + 1}` });
  return (
    <div className="relative">
      <div className={`grid h-[300px] gap-2 overflow-hidden rounded-[30px] sm:h-[460px] ${mosaic ? "sm:grid-cols-4 sm:grid-rows-2" : ""}`}>
        {/* The large photo: on phones it is the swipeable slider, on wide screens the first photo. */}
        <div className={`relative bg-brand-100 ${mosaic ? "sm:col-span-2 sm:row-span-2" : ""}`} {...swipe}>
          <button type="button" onClick={() => show(i)} aria-label={t("Открыть фото на весь экран", "Open the photo full screen")} className="absolute inset-0 cursor-zoom-in">
            <Image src={images[i]} alt={alt(i)} fill priority={i === 0} fetchPriority={i === 0 ? "high" : "auto"} sizes={mosaic ? MAIN : "(max-width: 1280px) 100vw, 1240px"} className={`object-cover ${mosaic ? "sm:hidden" : ""}`} />
            {/* Same sizes as the phone photo: while it shows photo 1, both are one download. */}
            {mosaic && <Image src={images[0]} alt={alt(0)} fill priority sizes={MAIN} className="hidden object-cover sm:block" />}
          </button>
          {n > 1 && (
            <span className={mosaic ? "sm:hidden" : ""}>
              <button type="button" onClick={() => go(-1)} aria-label={t("Предыдущее фото", "Previous photo")} className={`${arrow} start-3 max-sm:hidden`}><Chevron dir="left" /></button>
              <button type="button" onClick={() => go(1)} aria-label={t("Следующее фото", "Next photo")} className={`${arrow} end-3 max-sm:hidden`}><Chevron dir="right" /></button>
              <span className="absolute bottom-4 end-4 rounded-full bg-black/55 px-3 py-1 text-xs font-bold tabular-nums text-white backdrop-blur-sm">{i + 1} / {n}</span>
            </span>
          )}
        </div>
        {mosaic && images.slice(1, 5).map((src, k) => (
          <button key={src + k} type="button" onClick={() => show(k + 1)} aria-label={t(`Открыть фото ${k + 2}`, `Open photo ${k + 2}`, { fa: `باز کردن عکس ${k + 2}`, de: `Foto ${k + 2} öffnen` })} className="group relative hidden cursor-zoom-in overflow-hidden bg-brand-100 sm:block">
            <Image src={src} alt="" fill sizes="320px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-105" />
          </button>
        ))}
      </div>
      {n > 1 && (
        <button type="button" onClick={() => show(0)} className="absolute bottom-4 start-4 flex h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-ink shadow-[0_6px_18px_-8px_rgb(0_0_0/0.5)] transition-colors hover:bg-sand">
          <GridIcon />{t(`Все ${n} фото`, `All ${n} photos`, { fa: `همهٔ ${n} عکس`, de: `Alle ${n} Fotos` })}
        </button>
      )}
      {open !== null && <Viewer images={images} title={title} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
