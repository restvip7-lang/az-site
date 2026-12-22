"use client";
// Reports a goal once when the page part it stands in appears (e.g. object_view on an object page).
import { useEffect } from "react";
import { track, type Goal } from "@/lib/track";

export default function TrackView({ goal, params }: { goal: Goal; params?: Record<string, string | number> }) {
  const key = JSON.stringify(params ?? {});
  useEffect(() => {
    track(goal, JSON.parse(key));
  }, [goal, key]);
  return null;
}
