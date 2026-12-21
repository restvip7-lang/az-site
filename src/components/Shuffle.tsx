"use client";
import { Children, useEffect, useState, type ReactNode } from "react";

/**
 * Renders its children in a random order picked in the browser, so a cached page does not always put
 * the same person first. The first `keep` children stay in place.
 */
export default function Shuffle({ children, keep = 0 }: { children: ReactNode; keep?: number }) {
  const items = Children.toArray(children);
  const n = items.length;
  const [order, setOrder] = useState<number[] | null>(null);

  useEffect(() => {
    const idx = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > keep; i--) {
      const j = keep + Math.floor(Math.random() * (i - keep + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    setOrder(idx);
  }, [n, keep]);

  return <>{order && order.length === n ? order.map((i) => items[i]) : items}</>;
}
