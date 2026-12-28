"use client";
import { useState } from "react";
import PhoneInput from "@/components/PhoneInput";
import { ActionForm, PhotoField, Submit } from "@/components/admin/AdminUI";
import { LANG_NAMES } from "@/lib/content";
import type { FormState } from "@/lib/admin/forms";
import { useT } from "@/lib/admin/i18n/client";

export interface TeamValues {
  id?: number; name: string; name_en: string; role: string; role_en: string; photo: string; langs: string[]; phone: string;
  on_site: boolean; on_home: boolean; in_form: boolean; office: string;
}

// Language names for the Turkish admin; Russian and English ones come with the list itself.
const TR_NAMES: Record<string, string> = {
  ru: "Rusça", en: "İngilizce", tr: "Türkçe", uk: "Ukraynaca", kk: "Kazakça", uz: "Özbekçe", az: "Azerbaycanca", ce: "Çeçence",
  de: "Almanca", fr: "Fransızca", ar: "Arapça", fa: "Farsça",
};

/** One person of «Команда на сайте»: names and roles in two languages, photo, languages, WhatsApp, where shown. */
export default function TeamForm({ action, values, lang }: { action: (s: FormState, fd: FormData) => Promise<FormState>; values: TeamValues; lang: "ru" | "tr" | "en" }) {
  const t = useT();
  const [phone, setPhone] = useState(values.phone);
  const check = (name: keyof TeamValues, title: string, hint: string) => (
    <label className="flex items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={Boolean(values[name])} className="mt-1 h-5 w-5 accent-brand-500" />
      <span>
        <span className="block font-bold text-ink">{title}</span>
        <span className="text-sm text-slate-500">{hint}</span>
      </span>
    </label>
  );
  return (
    <ActionForm action={action} className="grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="adm-card grid gap-4 sm:grid-cols-2">
        <label>
          <span className="adm-label">{t("Имя на русском")}</span>
          <input name="name" required defaultValue={values.name} className="adm-input" />
        </label>
        <label>
          <span className="adm-label">{t("Имя латиницей (для английской версии)")}</span>
          <input name="name_en" defaultValue={values.name_en} className="adm-input" />
        </label>
        <label>
          <span className="adm-label">{t("Должность на русском")}</span>
          <input name="role" required defaultValue={values.role} className="adm-input" />
        </label>
        <label>
          <span className="adm-label">{t("Должность на английском")}</span>
          <input name="role_en" defaultValue={values.role_en} className="adm-input" />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="adm-label">{t("Языки")}</legend>
          <div className="flex flex-wrap gap-2">
            {Object.entries(LANG_NAMES).map(([code, names]) => (
              <label key={code} className="adm-chip">
                <input type="checkbox" name="langs" value={code} defaultChecked={values.langs.includes(code)} className="peer sr-only" />
                <span className="peer-checked:bg-brand-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sky">{lang === "tr" ? (TR_NAMES[code] ?? names[1]) : names[lang === "en" ? 1 : 0]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <label htmlFor="team-phone" className="adm-label">{t("Рабочий WhatsApp")}</label>
          <div className="max-w-xs"><PhoneInput id="team-phone" name="phone" value={phone} onValue={setPhone} lang={lang} home="90" plain className="adm-input" /></div>
          <span className="adm-hint">{t("Номер с кодом страны. Пусто — номера на сайте не будет.")}</span>
        </div>
        <label className="sm:col-span-2">
          <span className="adm-label">{t("Офис")}</span>
          <select name="office" defaultValue={values.office} className="adm-input max-w-xs">
            <option value="">{t("Не указан")}</option>
            <option value="alanya">{t("Алания")}</option>
            <option value="antalya">{t("Анталия")}</option>
            <option value="both">{t("Оба офиса")}</option>
          </select>
          <span className="adm-hint">{t("Человек появится на странице этого офиса.")}</span>
        </label>
      </div>
      <div className="space-y-6">
        <div className="adm-card">
          <PhotoField name="photo" initial={values.photo ? [values.photo] : []} folder="team" multiple={false} label={t("Фото")} />
          <p className="adm-hint mt-2">{t("Лучше вертикальное фото по пояс: на сайте карточка 4 : 5, лицо сверху.")}</p>
        </div>
        <div className="adm-card space-y-4">
          {check("on_site", t("Показывать на сайте"), t("Страницы «Команда» и «О компании»."))}
          {check("on_home", t("На главной"), t("Блок «Эксперты AZPO»."))}
          {check("in_form", t("В форме консультации"), t("Каталог и страницы объектов."))}
        </div>
        <Submit>{t("Сохранить")}</Submit>
      </div>
    </ActionForm>
  );
}
