"use client";
import { useState } from "react";

/**
 * "tick" once the value has changed after the page loaded, so a count or a price answers the visitor's action
 * with a short animation, and nothing moves on the first paint. Use it with `key={value}` on the element.
 */
export function useTick(value: unknown) {
  const [prev, setPrev] = useState(value);
  const [changed, setChanged] = useState(false);
  if (value !== prev) {
    setPrev(value);
    setChanged(true);
  }
  return changed ? "tick" : "";
}
