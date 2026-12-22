import { badgeLabel, type BadgeDef } from "@/lib/badges";
import type { Lang } from "@/lib/lang";

/**
 * Badges worth a highlight: a hot offer (light passes over it, on cards too: managers tick few of them) and
 * citizenship (its mark sends a signal, on the object page only: too many cards have it).
 */
const ACCENT: Record<string, string> = { hot: "shine", citizenship: "signal" };

function Icon({ b }: { b: BadgeDef }) {
  if (b.icon === "fire") return <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 11 11c0-4 1-9 1-9Zm0 20a7 7 0 0 0 7-7c0-2.6-1-4.6-2-6 0 3-2 4-2 4s1-6-3-9c0 0 1 5-3 8-1.3 1-3 3-3 5a6 6 0 0 0 6 5Z" /></svg>;
  if (b.icon === "up") return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></svg>;
  if (b.icon === "star") return <svg width="12" height="12" viewBox="0 0 24 24" fill="#c9a227" aria-hidden><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.2l1.5-7L2 9.4l7-.8Z" /></svg>;
  return <span aria-hidden className={`hl-dot h-2 w-2 rounded-full ${b.dot}`} />;
}

/** One mark on an object photo or beside its title. `accent`: highlight it once when it comes into view. */
export default function Badge({ b, lang, size = "sm", accent = false }: { b: BadgeDef; lang: Lang; size?: "sm" | "md"; accent?: boolean }) {
  return (
    <span data-hl={accent ? ACCENT[b.key] : undefined} className={`inline-flex items-center gap-1.5 rounded-full font-bold shadow-sm ${size === "md" ? "px-3 py-1.5 text-[13px] ring-1 ring-line" : "px-2.5 py-1 text-[11px]"} ${b.cls}`}>
      <Icon b={b} />{badgeLabel(b, lang)}
    </span>
  );
}
