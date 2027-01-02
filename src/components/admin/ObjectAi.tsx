"use client";
// AI help in the object form: writes the name and description from the facts filled in above, improves the
// manager's own text, or makes the other language from the filled one. It fills the fields; nothing is saved
// until the manager presses «Сохранить», and «Вернуть как было» puts the previous texts back.
import { useRef, useState } from "react";
import type { ObjectAiMode, ObjectLang, ObjectTexts } from "@/lib/ai/object-text";
import { useT } from "@/lib/admin/i18n/client";

const FIELDS: Record<ObjectLang, { title: string; description: string }> = {
  ru: { title: "title", description: "description" },
  en: { title: "title_en", description: "description_en" },
};
const LANGS: ObjectLang[] = ["ru", "en"];
/** Fields that are not facts about the object. */
const SKIP = new Set(["id", "status", "photos", "map_url", "title_en", "description", "description_en", "title_fa", "description_fa", "title_de", "description_de"]);

type Field = HTMLInputElement | HTMLTextAreaElement;
type Request = { mode: ObjectAiMode; source: ObjectLang; fields: Record<string, string[]>; labels: { city?: string; district?: string }; texts: ObjectTexts };

const DONE: Record<ObjectAiMode, string> = {
  write: "Название и описание написаны на русском и английском.",
  improve: "Текст улучшен, вторая версия сделана по нему.",
  translate: "Перевод готов.",
};

export default function ObjectAi() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<ObjectAiMode | null>(null);
  const [note, setNote] = useState<{ ok?: string; error?: string } | null>(null);
  const [undo, setUndo] = useState<Record<string, string> | null>(null);
  const last = useRef<Request | null>(null);

  const form = () => ref.current?.closest("form") ?? null;
  const field = (name: string) => form()?.elements.namedItem(name) as Field | null;
  const read = (): ObjectTexts =>
    Object.fromEntries(LANGS.map((l) => [l, { title: field(FIELDS[l].title)?.value ?? "", description: field(FIELDS[l].description)?.value ?? "" }])) as ObjectTexts;

  /** The facts of the form as they are now, with the names of the chosen city and district. */
  function collect(mode: ObjectAiMode): Request | null {
    const f = form();
    if (!f) return null;
    const fields: Record<string, string[]> = {};
    new FormData(f).forEach((v, k) => {
      if (typeof v !== "string" || SKIP.has(k) || !v.trim()) return;
      (fields[k] ??= []).push(v);
    });
    const city = f.elements.namedItem("city") as HTMLSelectElement | null;
    const district = f.elements.namedItem("district") as HTMLSelectElement | HTMLInputElement | null;
    const districtLabel = district instanceof HTMLSelectElement ? district.selectedOptions[0]?.text : district?.value;
    const texts = read();
    // The language the manager wrote in: Russian first.
    const source: ObjectLang = texts.ru.description.trim() ? "ru" : texts.en.description.trim() ? "en" : "ru";
    return { mode, source, fields, labels: { city: city?.selectedOptions[0]?.text, district: districtLabel || undefined }, texts };
  }

  async function run(req: Request | null) {
    if (!req || busy) return;
    if (req.mode !== "write" && !req.texts[req.source].description.trim()) {
      setNote({ error: t("Сначала напишите описание: его ИИ и улучшит или переведёт.") });
      return;
    }
    setBusy(req.mode);
    setNote(null);
    try {
      const res = await fetch("/admin/api/ai/object/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(req) });
      const data = (await res.json().catch(() => ({}))) as { texts?: ObjectTexts; error?: string; seconds?: number };
      if (!res.ok || !data.texts) throw new Error(data.error || t("Не получилось. Попробуйте ещё раз."));
      // Translating keeps the source as the manager wrote it.
      const langs = req.mode === "translate" ? LANGS.filter((l) => l !== req.source) : LANGS;
      const before: Record<string, string> = {};
      for (const l of langs) {
        for (const k of ["title", "description"] as const) {
          const el = field(FIELDS[l][k]);
          if (!el) continue;
          before[FIELDS[l][k]] ??= el.value;
          el.value = data.texts[l][k];
        }
      }
      // Undo goes back to the texts before the first of several tries in a row.
      setUndo((u) => (last.current === req && u ? u : before));
      last.current = req;
      setNote({ ok: `${t(DONE[req.mode])} ${t("Проверьте факты перед сохранением.")}` });
    } catch (err) {
      setNote({ error: err instanceof Error ? err.message : t("Не получилось. Попробуйте ещё раз.") });
    } finally {
      setBusy(null);
    }
  }

  function restore() {
    if (!undo) return;
    for (const [name, value] of Object.entries(undo)) {
      const el = field(name);
      if (el) el.value = value;
    }
    setUndo(null);
    last.current = null;
    setNote({ ok: t("Тексты возвращены как были.") });
  }

  const btn = "adm-btn px-3.5 py-2 text-sm disabled:opacity-50";
  return (
    <div ref={ref} className="rounded-[18px_6px_18px_6px] bg-brand-50 p-4 ring-1 ring-brand-500/15">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-black text-ink">{t("Помощь ИИ")}</span>
        <button type="button" disabled={!!busy} onClick={() => run(collect("write"))} className={`${btn} adm-btn-primary`}
          data-tip={t("Напишет название и описание по характеристикам выше, на русском и английском")}>
          {busy === "write" ? t("Пишу…") : t("Сгенерировать")}
        </button>
        <button type="button" disabled={!!busy} onClick={() => run(collect("improve"))} className={`${btn} adm-btn-ghost`}
          data-tip={t("Сохранит ваши факты и мысли, исправит ошибки, сделает текст сильнее для поисковиков")}>
          {busy === "improve" ? t("Улучшаю…") : t("Улучшить мой текст")}
        </button>
        <button type="button" disabled={!!busy} onClick={() => run(collect("translate"))} className={`${btn} adm-btn-ghost`}
          data-tip={t("Сделает английскую версию из русской, а если заполнен только английский, то русскую")}>
          {busy === "translate" ? t("Перевожу…") : t("Перевести")}
        </button>
      </div>
      {busy && (
        <p role="status" className="mt-3 flex items-center gap-2 text-sm text-slate-600">
          <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-500/30 border-t-brand-500" />{t("ИИ пишет, обычно 20–60 секунд. Поля заполнятся сами.")}</p>
      )}
      {!busy && note?.error && <p role="alert" className="mt-3 text-sm font-bold text-red-700">{t(note.error)}</p>}
      {!busy && note?.ok && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold text-emerald-800">{t(note.ok)}</span>
          {last.current && <button type="button" onClick={() => run(last.current)} className="font-bold text-brand-500 hover:underline">{t("Ещё вариант")}</button>}
          {undo && <button type="button" onClick={restore} className="font-bold text-slate-600 hover:underline">{t("Вернуть как было")}</button>}
        </div>
      )}
      {!busy && !note && (
        <p className="adm-hint">{t("Заполните характеристики выше: чем больше фактов, тем точнее текст. ИИ пишет только по ним и ничего не сохраняет сам.")}</p>
      )}
    </div>
  );
}
