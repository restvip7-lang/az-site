"use client";
// Small building blocks of the admin: forms that keep what was typed when the server says "no",
// a submit button that shows progress, confirmation for deletes, photo upload, the side menu.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, startTransition, useActionState, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { FormState } from "@/lib/admin/forms";
import type { Area } from "@/lib/admin/auth";
import { useT } from "@/lib/admin/i18n/client";

const Pending = createContext(false);
/** Whether the form around is being sent. */
export const usePending = () => useContext(Pending);

/**
 * A form bound to a server action. React resets a form after its action runs; dispatching by hand
 * avoids that, so a validation error never wipes the fields. Without JavaScript the plain action still works.
 */
export function ActionForm({ action, children, className, id, resetOnOk }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: ReactNode; className?: string; id?: string; resetOnOk?: boolean }) {
  const t = useT();
  const [state, formAction, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (resetOnOk && state?.ok) ref.current?.reset();
  }, [resetOnOk, state]);
  return (
    <form
      ref={ref}
      id={id}
      action={formAction}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => formAction(fd));
      }}
    >
      <Pending.Provider value={pending}>{children}</Pending.Provider>
      <div aria-live="polite" className="col-span-full">
        {state?.error && <p role="alert" className="mt-4 rounded-[14px_4px_14px_4px] bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{t(state.error)}</p>}
        {state?.ok && <p className="mt-4 rounded-[14px_4px_14px_4px] bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{t(state.ok)}</p>}
        {state?.link && <CopyLink link={state.link} />}
      </div>
    </form>
  );
}

/** A link to pass on (an invitation), with a copy button. */
function CopyLink({ link }: { link: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
      <input readOnly value={link} aria-label={t("Ссылка для входа")} onFocus={(e) => e.currentTarget.select()} className="adm-input font-mono text-xs" />
      <button
        type="button"
        className="adm-btn adm-btn-ghost shrink-0"
        onClick={() => navigator.clipboard?.writeText(link).then(() => setCopied(true), () => setCopied(false))}
      >
        {copied ? t("Скопировано") : t("Скопировать")}
      </button>
    </div>
  );
}

export function Submit({ children, busy, className = "", name, value }: { children: ReactNode; busy?: string; className?: string; name?: string; value?: string }) {
  const t = useT();
  busy ??= t("Сохраняю…");
  const pending = useContext(Pending);
  const [mine, setMine] = useState(false);
  useEffect(() => { if (!pending) setMine(false); }, [pending]);
  // Several buttons can share one form (save, test, remove): only the pressed one says it is busy.
  const busyHere = pending && (mine || !name);
  return (
    <button type="submit" name={name} value={value} disabled={pending} onClick={() => setMine(true)} className={`adm-btn ${/adm-btn-(ghost|danger)/.test(className) ? "" : "adm-btn-primary"} ${className}`}>
      {busyHere && <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {busyHere ? busy : children}
    </button>
  );
}

/**
 * A folded block (<details>) that starts open or closed. It keeps what the person did afterwards: when a save
 * inside it changes the condition (the first recipient added, a token saved), it does not snap shut and hide the result.
 */
export function Fold({ summary, open = false, className = "", children }: { summary: ReactNode; open?: boolean; className?: string; children: ReactNode }) {
  const [first] = useState(open);
  return (
    <details open={first} className={`adm-fold ${className}`}>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}

/** A delete button inside a plain <form action={…}>: asks first. */
export function ConfirmButton({ children, message, className = "adm-btn adm-btn-danger", name, value, tip }: { children: ReactNode; message: string; className?: string; name?: string; value?: string; tip?: string }) {
  return (
    <button type="submit" name={name} value={value} data-tip={tip} aria-label={tip} className={className} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}

interface NavItem { href: string; label: string; area?: Area; owner?: boolean; children?: NavItem[] }

/** The menu by groups: everything about objects under «Объекты», about search engines under «SEO», and so on. */
const NAV: NavItem[] = [
  { href: "/admin/", label: "Обзор" },
  {
    href: "/admin/leads/", label: "Заявки", area: "leads", children: [
      { href: "/admin/leads/", label: "Все заявки" },
      { href: "/admin/leads/alerts/", label: "Подписки" },
    ],
  },
  {
    href: "/admin/objects/", label: "Объекты", area: "objects", children: [
      { href: "/admin/objects/", label: "Все объекты" },
      { href: "/admin/objects/exclusive/", label: "Эксклюзивы" },
      { href: "/admin/objects/best/", label: "Лучшие на главной" },
    ],
  },
  {
    href: "/admin/articles/", label: "Статьи и новости", area: "articles", children: [
      { href: "/admin/articles/", label: "Все статьи" },
      { href: "/admin/articles/ai/", label: "ИИ-новости" },
    ],
  },
  { href: "/admin/team/", label: "Команда на сайте", area: "team" },
  {
    href: "/admin/careers/", label: "Вакансии", area: "careers", children: [
      { href: "/admin/careers/", label: "Все вакансии" },
      { href: "/admin/careers/applications/", label: "Отклики" },
    ],
  },
  {
    href: "/admin/seo/", label: "SEO", area: "seo", children: [
      { href: "/admin/seo/", label: "Посадочные страницы" },
      { href: "/admin/seo/texts/", label: "Свои тексты" },
      { href: "/admin/redirects/", label: "Редиректы", area: "redirects" },
    ],
  },
];

/** The sections this staff member sees; the staff page is "Мой пароль" for everyone but owners. */
export function AdminNav({ areas, owner }: { areas: Area[]; owner: boolean }) {
  const t = useT();
  const path = usePathname();
  const team: NavItem = owner
    ? { href: "/admin/staff/", label: "Доступ к админке", children: [{ href: "/admin/staff/", label: "Сотрудники" }, { href: "/admin/log/", label: "Журнал входов и действий" }] }
    : { href: "/admin/staff/", label: "Мой пароль" };
  const allowed = (i: NavItem) => !i.area || areas.includes(i.area);
  const settings: NavItem[] = owner
    ? [{ href: "/admin/settings/ai/", label: "Настройки", children: [{ href: "/admin/settings/ai/", label: "Искусственный интеллект" }, { href: "/admin/settings/notify/", label: "Уведомления" }, { href: "/admin/settings/bitrix/", label: "Битрикс24" }] }]
    : [];
  const items = [...NAV.filter(allowed), ...settings, team];
  const here = (href: string) => (href === "/admin/" ? path === "/admin/" || path === "/admin" : path.startsWith(href));
  // A group is open when one of its pages is open; the redirects page belongs to SEO though its address does not.
  const inGroup = (i: NavItem) => here(i.href) || !!i.children?.some((c) => here(c.href));
  const link = "block whitespace-nowrap rounded-[14px_4px_14px_4px] px-3.5 py-2.5 text-sm font-bold transition-colors duration-150";
  return (
    <nav aria-label={t("Разделы админки")} className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((i) => {
        const open = inGroup(i);
        const kids = i.children?.filter(allowed);
        // The exact page among the group's pages: the longest address that matches.
        const current = kids?.filter((c) => here(c.href)).sort((a, b) => b.href.length - a.href.length)[0];
        return (
          <div key={i.label} className="contents lg:block">
            <Link href={i.href} aria-current={open && !kids ? "page" : undefined}
              className={`${link} ${open ? (kids ? "text-white" : "bg-white text-brand-500") : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
              {t(i.label)}
            </Link>
            {open && kids && (
              <div className="contents lg:mb-1 lg:ml-3 lg:block lg:border-l lg:border-white/20 lg:pl-2">
                {kids.map((c) => (
                  <Link key={c.href} href={c.href} aria-current={c === current ? "page" : undefined}
                    className={`${link} !py-2 font-semibold ${c === current ? "bg-white text-brand-500" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                    {t(c.label)}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

/* ───────────── Photos ───────────── */

/** Shrinks a photo in the browser to at most 2400 px, so one upload stays well under the request limit. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 3.5e6 && ["image/jpeg", "image/png", "image/webp"].includes(file.type)) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return await new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("canvas"))), "image/jpeg", 0.88));
  } catch {
    return file;
  }
}

export function PhotoField({ name, initial, folder, multiple = true, label }: { name: string; initial: string[]; folder: "objects" | "articles" | "team"; multiple?: boolean; label: string }) {
  const t = useT();
  const [photos, setPhotos] = useState<string[]>(initial);
  const [progress, setProgress] = useState<[number, number] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const drag = useRef<number | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function add(files: File[]) {
    const list = files.filter((f) => f.type.startsWith("image/")).slice(0, multiple ? 40 : 1);
    if (!list.length) return;
    setErrors([]);
    setProgress([0, list.length]);
    for (const [i, f] of list.entries()) {
      try {
        const blob = await shrink(f);
        const res = await fetch(`/admin/api/upload/?folder=${folder}`, { method: "POST", headers: { "Content-Type": blob.type || "image/jpeg" }, body: blob });
        const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (!res.ok || !j.url) throw new Error(j.error ?? t("ошибка {0}", [res.status]));
        setPhotos((p) => (multiple ? [...p, j.url!] : [j.url!]));
      } catch (e) {
        setErrors((x) => [...x, `${f.name}: ${e instanceof Error ? t(e.message) : t("не загрузилось")}`]);
      }
      setProgress([i + 1, list.length]);
    }
    setProgress(null);
    if (input.current) input.current.value = "";
  }
  const move = (from: number, to: number) =>
    setPhotos((p) => {
      if (to < 0 || to >= p.length) return p;
      const next = [...p];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });

  return (
    <fieldset>
      <legend className="adm-label">{label}</legend>
      <input type="hidden" name={name} value={multiple ? JSON.stringify(photos) : (photos[0] ?? "")} />
      {photos.length > 0 && (
        <ul className={`mb-3 grid gap-3 ${multiple ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4" : "max-w-sm"}`}>
          {photos.map((src, i) => (
            <li key={src} draggable={multiple}
              onDragStart={() => (drag.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (drag.current !== null) move(drag.current, i); drag.current = null; }}
              className="group relative overflow-hidden rounded-[18px_6px_18px_6px] bg-sand ring-1 ring-brand-500/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              {multiple && i === 0 && <span className="absolute left-2 top-2 rounded-full bg-brand-500 px-2.5 py-1 text-[11px] font-bold text-white">{t("Главное фото")}</span>}
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2">
                {multiple && <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="adm-icon" aria-label={t("Сдвинуть влево")} data-tip={t("Сдвинуть левее. Первое фото — главное")}>←</button>}
                {multiple && <button type="button" onClick={() => move(i, i + 1)} disabled={i === photos.length - 1} className="adm-icon" aria-label={t("Сдвинуть вправо")} data-tip={t("Сдвинуть правее")} data-tip-end="">→</button>}
                <button type="button" onClick={() => setPhotos((p) => p.filter((x) => x !== src))} className="adm-icon" aria-label={t("Убрать фото")} data-tip={t("Убрать фото из галереи")} data-tip-end="">×</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (drag.current === null) add([...e.dataTransfer.files]); }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-[22px_6px_22px_6px] border-2 border-dashed px-4 py-7 text-center text-sm transition-colors duration-150 ${over ? "border-brand-500 bg-brand-50" : "border-brand-500/25 bg-white hover:border-brand-500/60"}`}>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} className="sr-only" onChange={(e) => add([...(e.target.files ?? [])])} />
        <span className="font-bold text-brand-500">{progress ? t("Загружаю {0} из {1}…", [progress[0], progress[1]]) : multiple ? t("Добавить фото") : photos.length ? t("Заменить фото") : t("Загрузить фото")}</span>
        <span className="text-slate-500">{multiple ? t("Перетащите сюда или выберите файлы. Порядок меняется перетаскиванием.") : t("JPG, PNG или WebP")}</span>
      </label>
      {errors.length > 0 && <ul role="alert" className="mt-2 space-y-1 text-sm font-bold text-red-700">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
    </fieldset>
  );
}
