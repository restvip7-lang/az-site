import Link from "next/link";
import { adminT } from "@/lib/admin/i18n/server";

export interface Tab { href: string; label: string; count?: number; active: boolean }

/**
 * Tabs over a list: one part of it at a time instead of one long mixed list.
 * `sub`: the second row under the section tabs, lighter, so the two levels are told apart.
 */
export default function Tabs({ items, label, sub = false }: { items: Tab[]; label: string; sub?: boolean }) {
  const look = (on: boolean) => sub
    ? `rounded-[10px] px-3 py-1.5 text-[13px] ${on ? "bg-white text-ink shadow-sm ring-1 ring-brand-500/30" : "text-slate-600 hover:bg-white/70 hover:text-ink"}`
    : `rounded-full px-4 py-2 text-sm ring-1 ${on ? "bg-brand-500 text-white ring-brand-500" : "bg-white text-brand-500 ring-brand-500/20 hover:ring-brand-500/50"}`;
  return (
    <nav aria-label={label} className={`no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 ${sub ? "" : "mb-5"}`}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} aria-current={t.active ? "page" : undefined}
          className={`inline-flex shrink-0 items-center gap-2 font-bold transition-colors duration-150 ${look(t.active)}`}>
          {t.label}
          {t.count !== undefined && <span className={`text-xs tabular-nums ${t.active && !sub ? "text-white/75" : "text-slate-500"}`}>{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** The tabs of the SEO section, on each of its pages. */
export async function SeoTabs({ at, redirects }: { at: "landings" | "texts" | "redirects"; redirects: boolean }) {
  const t = await adminT();
  const items: Tab[] = [
    { href: "/admin/seo/", label: t("Посадочные страницы"), active: at === "landings" },
    { href: "/admin/seo/texts/", label: t("Свои тексты"), active: at === "texts" },
    ...(redirects ? [{ href: "/admin/redirects/", label: t("Редиректы"), active: at === "redirects" }] : []),
  ];
  return <Tabs items={items} label={t("Разделы SEO")} />;
}
