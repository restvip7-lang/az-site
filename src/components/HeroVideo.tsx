"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The background film of the azpo.ru hero, without its cost: the poster (a next/image with priority)
 * is the LCP element, and the 1.7 MB video starts only after the page has loaded, on wide screens,
 * when the visitor has not asked for reduced motion or data saving. It fades in once it can play.
 */
export default function HeroVideo({ src }: { src: string }) {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || /2g/.test(conn?.effectiveType ?? "")) return;
    if (!matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches) return;
    const start = () => setTimeout(() => setOn(true), 600);
    if (document.readyState === "complete") start();
    else addEventListener("load", start, { once: true });
    return () => removeEventListener("load", start);
  }, []);

  useEffect(() => {
    if (on) ref.current?.play().catch(() => {});
  }, [on]);

  if (!on) return null;
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden
      onCanPlay={() => setReady(true)}
      className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
