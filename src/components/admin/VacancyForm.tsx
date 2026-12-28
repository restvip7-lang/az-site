"use client";
import { ActionForm, Fold, Submit } from "@/components/admin/AdminUI";
import { EMPLOYMENT, VACANCY_OFFICES, VACANCY_STATUSES, type VacancyRow } from "@/lib/careers";
import type { FormState } from "@/lib/admin/forms";
import { useT } from "@/lib/admin/i18n/client";

export type VacancyValues = Omit<VacancyRow, "id" | "slug" | "posted"> & { id?: number };

/** One vacancy: the Russian text, the English one (folded until it is written), where and on what terms, and its status. */
export default function VacancyForm({ action, values, enOpen = false }: { action: (s: FormState, fd: FormData) => Promise<FormState>; values: VacancyValues; enOpen?: boolean }) {
  const t = useT();
  const line = (name: "title" | "schedule" | "salary", en: boolean, label: string, placeholder: string, hint?: string) => {
    const key = en ? (`${name}_en` as const) : name;
    return (
      <label className={name === "title" ? "sm:col-span-2" : undefined}>
        <span className="adm-label">{label}</span>
        <input name={key} required={key === "title"} maxLength={160} defaultValue={values[key]} placeholder={placeholder} className="adm-input" />
        {hint && <span className="adm-hint">{hint}</span>}
      </label>
    );
  };
  const area = (name: "intro" | "duties" | "wanted" | "terms", en: boolean, label: string, rows: number, hint?: string) => {
    const key = en ? (`${name}_en` as const) : name;
    return (
      <label className="sm:col-span-2">
        <span className="adm-label">{label}</span>
        <textarea name={key} rows={rows} maxLength={4000} defaultValue={values[key]} className="adm-input" />
        {hint && <span className="adm-hint">{hint}</span>}
      </label>
    );
  };
  const each = t("Каждый пункт с новой строки.");
  const fields = (en: boolean) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {line("title", en, t("Название вакансии"), en ? "Real estate sales manager" : "Менеджер по продаже недвижимости")}
      {line("schedule", en, t("График (необязательно)"), en ? "5 days a week, 9:00 to 18:00" : "5 дней в неделю, с 9 до 18")}
      {line("salary", en, t("Доход (необязательно)"), en ? "Salary and a percentage of deals" : "Оклад и процент от сделок")}
      {area("intro", en, t("Коротко о месте"), 2, t("Одно или два предложения. Они видны в списке вакансий."))}
      {area("duties", en, t("Чем предстоит заниматься"), 5, each)}
      {area("wanted", en, t("Кого ищем"), 5, each)}
      {area("terms", en, t("Условия"), 4, each)}
    </div>
  );
  return (
    <ActionForm action={action} className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="space-y-6">
        <div className="adm-card">{fields(false)}</div>
        <div className="adm-card">
          <Fold summary={t("Английская версия")} open={enOpen || Boolean(values.title_en)}>
            <p className="mb-4 mt-2 text-sm text-slate-600">{t("Без неё вакансия видна только на русском сайте.")}</p>
            {fields(true)}
          </Fold>
        </div>
      </div>
      <div className="space-y-6">
        <fieldset className="adm-card space-y-3">
          <legend className="sr-only">{t("Статус")}</legend>
          {VACANCY_STATUSES.map((s) => (
            <label key={s.value} className="flex items-start gap-3">
              <input type="radio" name="status" value={s.value} defaultChecked={values.status === s.value} className="mt-1 h-5 w-5 shrink-0 accent-brand-500" />
              <span>
                <span className="block font-bold text-ink">{t(s.label)}</span>
                <span className="text-sm text-slate-500">{t(s.hint)}</span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="adm-card space-y-4">
          <label className="block">
            <span className="adm-label">{t("Офис")}</span>
            <select name="office" defaultValue={values.office} className="adm-input">
              {VACANCY_OFFICES.map((o) => <option key={o.value} value={o.value}>{t(o.ru)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="adm-label">{t("Занятость")}</span>
            <select name="employment" defaultValue={values.employment} className="adm-input">
              {EMPLOYMENT.map((e) => <option key={e.value} value={e.value}>{t(e.ru)}</option>)}
            </select>
          </label>
        </div>
        <Submit>{t("Сохранить")}</Submit>
      </div>
    </ActionForm>
  );
}
