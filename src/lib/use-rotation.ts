"use client";
import { useEffect, useState } from "react";

/**
 * A carousel index that starts at a random item and moves on by itself every `ms`, so every expert is
 * shown as often as the others. It stops while the visitor points at or works in the block (pass
 * `hold` to it) and for good once they step through it themselves.
 */
export function useRotation(n: number, ms = 6000) {
  const [i, setI] = useState(0);
  const [ready, setReady] = useState(false);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setI(Math.floor(Math.random() * n));
    setReady(true);
  }, [n]);

  useEffect(() => {
    if (!auto || paused || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(id);
  }, [auto, paused, n, ms]);

  const step = (d: number) => {
    setAuto(false);
    setI((v) => (v + d + n) % n);
  };
  const hold = {
    onPointerEnter: () => setPaused(true),
    onPointerLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
    },
  };
  return { i: n ? i % n : 0, ready, auto, step, hold };
}
