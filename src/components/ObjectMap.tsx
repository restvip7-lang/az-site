"use client";
import { useEffect, useRef, useState } from "react";
import type { MapPoint } from "@/lib/map-point";
import { trIn } from "@/lib/lang";
import { track } from "@/lib/track";
import { useLang } from "@/lib/use-lang";

/** The visitor accepted cookies: the map (which sets its own) may open by itself. */
function cookiesOk() {
  try {
    return localStorage.getItem("azpo_consent") === "all";
  } catch {
    return false;
  }
}

/**
 * The map of Yandex with a pin, right on the page. It is not loaded with the page: it opens when the visitor scrolls
 * to it and has accepted cookies, otherwise after a tap on the button.
 */
export default function ObjectMap({ point, title }: { point: MapPoint; title: string }) {
  const lang = useLang();
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || on) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && cookiesOk()) setOn(true);
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);

  const at = `${point.lng.toFixed(6)},${point.lat.toFixed(6)}`;
  const src = `https://yandex.ru/map-widget/v1/?${new URLSearchParams({ ll: at, z: "15", pt: `${at},pm2rdm`, l: "map", lang: lang === "en" ? "en_US" : "ru_RU" })}`;
  return (
    <div ref={box} className="relative h-[320px] overflow-hidden rounded-[24px] bg-[#e8f0f8] sm:h-[400px]">
      {on ? (
        <iframe src={src} title={title} className="absolute inset-0 h-full w-full border-0" allowFullScreen />
      ) : (
        <>
          <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M0 330c90-30 170 10 260-8s170-52 280-30 170 40 260 12v96H0z" fill="#bfe3f5" />
            <g stroke="#fff" strokeWidth="12" fill="none" strokeLinecap="round">
              <path d="M-10 262c120-40 220-6 330-26s210-60 490-22" />
              <path d="M150-10c10 90-20 160 0 250M330-10c-16 80 14 150-8 240M520-10c20 70-18 130 4 214M690-10c-14 80 20 140 6 226" />
            </g>
            <g stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round">
              <path d="M-10 90c200-30 360 24 820-10M-10 172c180-20 420 16 820-20M60-10c8 90-14 170-2 270M240-10c-10 90 12 160 2 236M424-10c12 80-8 150 2 218M606-10c-10 80 12 140 2 210" />
            </g>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
            <svg width="44" height="56" viewBox="0 0 44 56" aria-hidden><path d="M22 54S4 35 4 21a18 18 0 0 1 36 0c0 14-18 33-18 33z" fill="#d1293d" stroke="#fff" strokeWidth="3" /><circle cx="22" cy="21" r="7" fill="#fff" /></svg>
            <button type="button" onClick={() => { setOn(true); track("map_open"); }} className="btn btn-primary shadow-lg">{trIn(lang, "Показать на карте", "Show the map")}</button>
          </div>
        </>
      )}
    </div>
  );
}
