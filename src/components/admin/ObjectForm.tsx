"use client";
// Object editor: a developer's new-build project or a single listing. The fields are those of the AZPO
// catalogue (an object moved from azpo.ru shows every value it had there); field names match the server action.
import { useState } from "react";
import {
  OBJECT_DISTANCES, OBJECT_FEATURES, OBJECT_HEATING, OBJECT_LAYOUTS, OBJECT_TAGS, OBJECT_TYPES, OBJECT_VIEWS,
  withExtras, type DistanceKey, type FormState,
} from "@/lib/admin/forms";
import { ActionForm, PhotoField, Submit } from "./AdminUI";
import ExclusiveCard, { type ExclusiveValues } from "./ExclusiveCard";
import ObjectAi from "./ObjectAi";
import { useT } from "@/lib/admin/i18n/client";

export interface ObjectValues {
  id?: number;
  source?: string | null;
  published: boolean;
  /** Sold: the page stays on the site with a "Продано" banner, the object leaves the catalogue. */
  sold: boolean;
  is_project: boolean;
  title: string;
  developer: string;
  city: string;
  district: string;
  types: string[];
  layouts: string[];
  bed_min: string;
  bed_max: string;
  bathrooms: string;
  bathrooms_max: string;
  area: string;
  area_max: string;
  floor: string;
  floors: string;
  year: string;
  furnished: boolean;
  installments: string;
  aidat: string;
  price: string;
  price_max: string;
  currency: "EUR" | "USD";
  tags: string[];
  features: string[];
  views: string[];
  heating: string[];
  dist: Record<DistanceKey, { v: string; u: "m" | "km" }>;
  map_url: string;
  description: string;
  /** English version of the page: the object's English page is indexed only when description_en is filled in. */
  title_en: string;
  description_en: string;
  title_fa: string;
  description_fa: string;
  title_de: string;
  description_de: string;
  photos: string[];
  ex: ExclusiveValues;
}

export interface ObjectOptions {
  cities: { key: string; name: string; districts: { value: string; label: string }[] }[];
}

const label = (v: string) => (v === "Вторичное жилье" ? "Вторичное жильё" : v === "Охрана 24 7" ? "Охрана 24/7" : v.charAt(0).toUpperCase() + v.slice(1));

/** A group of on/off chips sending every checked value under one name. */
function Chips({ legend, name, vocab, values, hint }: { legend: string; name: string; vocab: string[]; values: string[]; hint?: string }) {
  const t = useT();
  return (
    <fieldset>
      <legend className="adm-label">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {withExtras(vocab, values).map((v) => (
          <label key={v} className="adm-chip">
            <input type="checkbox" name={name} value={v} defaultChecked={values.includes(v)} className="peer sr-only" />
            <span className="peer-checked:bg-brand-500 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-sky">{t(label(v))}</span>
          </label>
        ))}
      </div>
      {hint && <span className="adm-hint">{hint}</span>}
    </fieldset>
  );
}

function Num({ name, label: text, value, placeholder, decimal }: { name: string; label: string; value: string; placeholder?: string; decimal?: boolean }) {
  return (
    <label>
      <span className="adm-label">{text}</span>
      <input name={name} inputMode={decimal ? "decimal" : "numeric"} defaultValue={value} placeholder={placeholder} className="adm-input tabular-nums" />
    </label>
  );
}

/** One status instead of two ticks: draft (not on the site), on the site, sold (the page stays with a banner). */
const STATUSES = [
  ["draft", "Черновик", "Не виден на сайте. Можно спокойно заполнять и сохранять."],
  ["live", "На сайте", "Объект в каталоге и в поиске."],
  ["sold", "Продан", "Объект уходит из каталога, а его страница остаётся с плашкой «Продано» и похожими объектами. Через 90 дней ссылка ведёт на каталог района. Удалять проданные объекты не нужно."],
] as const;

export default function ObjectForm({ action, values, options }: { action: (s: FormState, fd: FormData) => Promise<FormState>; values: ObjectValues; options: ObjectOptions }) {
  const t = useT();
  const [city, setCity] = useState(values.city || options.cities[0]?.key);
  const [isProject, setIsProject] = useState(values.is_project);
  const status = !values.published ? "draft" : values.sold ? "sold" : "live";
  const districts = options.cities.find((c) => c.key === city)?.districts ?? [];
  const known = districts.some((d) => d.value === values.district);
  const [district, setDistrict] = useState(values.district && !known ? "__other" : values.district);
  // "до" fields are for projects; a single object shows them only when it already has a value there.
  const range = (v: string) => isProject || Boolean(v);

  return (
    <ActionForm action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <div className="space-y-6">
        <section className="adm-card space-y-5">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Что это")}>
            {[["1", t("Новостройка застройщика"), t("Комплекс с несколькими планировками")], ["0", t("Отдельный объект"), t("Одна квартира, вилла или помещение")]].map(([v, h, d]) => (
              <label key={v} className={`flex-1 cursor-pointer rounded-[18px_6px_18px_6px] px-4 py-3 ring-1 transition-[box-shadow,background-color] duration-150 ${(v === "1") === isProject ? "bg-brand-50 ring-2 ring-brand-500" : "bg-white ring-brand-500/15 hover:ring-brand-500/40"}`}>
                <input type="radio" name="is_project" value={v} checked={(v === "1") === isProject} onChange={() => setIsProject(v === "1")} className="sr-only" />
                <span className="block font-black text-ink">{h}</span>
                <span className="text-sm text-slate-500">{d}</span>
              </label>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="adm-label">{t("Название *")}</span>
              <input name="title" required defaultValue={values.title} placeholder={isProject ? t("Например: ЖК Sea Pearl Residence") : t("Например: Квартира 2+1 у моря")} className="adm-input" />
              <span className="adm-hint">{t("Показывается на карточке и на странице объекта под заголовком.")}</span>
            </label>
            <label>
              <span className="adm-label">{t("Город *")}</span>
              <select name="city" required value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} className="adm-input">
                {options.cities.map((c) => <option key={c.key} value={c.key}>{c.name}</option>)}
              </select>
            </label>
            <label>
              <span className="adm-label">{t("Район")}</span>
              <select value={district} onChange={(e) => setDistrict(e.target.value)} name={district === "__other" ? undefined : "district"} className="adm-input">
                <option value="">{t("Без района")}</option>
                {districts.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
                <option value="__other">{t("Другой район…")}</option>
              </select>
            </label>
            {district === "__other" && (
              <label className="sm:col-span-2">
                <span className="adm-label">{t("Название района латиницей")}</span>
                <input name="district" required defaultValue={known ? "" : values.district} placeholder={t("Например: Kargicak")} className="adm-input" pattern="[A-Za-zÇçĞğİıÖöŞşÜü .'\-]+" />
                <span className="adm-hint">{t("Как в турецком адресе: из него получается адрес страницы района.")}</span>
              </label>
            )}
            <label className="sm:col-span-2">
              <span className="adm-label">{t("Застройщик")}</span>
              <input name="developer" defaultValue={values.developer} placeholder={t("Название компании")} className="adm-input" />
            </label>
          </div>
          <Chips legend={t("Тип недвижимости")} name="types" vocab={OBJECT_TYPES} values={values.types} hint={t("Можно выбрать несколько, например «Квартиры» и «Пентхаусы». Без типа объект не попадёт в разделы сайта по типам.")} />
        </section>

        <section className="adm-card space-y-5">
          <h2 className="adm-h2">{t("Цена, планировки и площадь")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Num name="price" label={isProject ? t("Цена от") : t("Цена")} value={values.price} placeholder="125 000" />
            {range(values.price_max) && <Num name="price_max" label={t("Цена до")} value={values.price_max} />}
            <label>
              <span className="adm-label">{t("Валюта")}</span>
              <select name="currency" defaultValue={values.currency} className="adm-input">
                <option value="EUR">{t("€ евро")}</option>
                <option value="USD">{t("$ доллары")}</option>
              </select>
            </label>
          </div>
          <p className="adm-hint -mt-2">{t("Пустая цена — на сайте будет «Цена по запросу».")}</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <Num name="bed_min" label={isProject ? t("Спален от") : t("Спален")} value={values.bed_min} placeholder={t("0 — студия")} />
            {range(values.bed_max) && <Num name="bed_max" label={t("Спален до")} value={values.bed_max} />}
            <Num name="bathrooms" label={isProject ? t("Санузлов от") : t("Санузлов")} value={values.bathrooms} />
            {range(values.bathrooms_max) && <Num name="bathrooms_max" label={t("Санузлов до")} value={values.bathrooms_max} />}
            <Num name="area" label={isProject ? t("Площадь от, м²") : t("Площадь, м²")} value={values.area} />
            {range(values.area_max) && <Num name="area_max" label={t("Площадь до, м²")} value={values.area_max} />}
          </div>
          <Chips legend={t("Планировки")} name="layouts" vocab={OBJECT_LAYOUTS} values={values.layouts} hint={t("Спальни + гостиные: 2+1 — две спальни и гостиная, 1+0 — студия. У новостройки отметьте все планировки комплекса.")} />
        </section>

        <ExclusiveCard values={values.ex} project={isProject} />

        <section className="adm-card space-y-5">
          <h2 className="adm-h2">{t("Дом и условия")}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {(!isProject || values.floor) && <Num name="floor" label={t("Этаж")} value={values.floor} />}
            <Num name="floors" label={t("Этажей в доме")} value={values.floors} />
            <Num name="year" label={t("Год постройки или сдачи")} value={values.year} placeholder="2026" />
            <Num name="aidat" label={t("Айдат в месяц, ₺")} value={values.aidat} placeholder="3000" />
            <label className="col-span-2 sm:col-span-3">
              <span className="adm-label">{t("Рассрочка")}</span>
              <input name="installments" defaultValue={values.installments} placeholder={t("До 24 месяцев, первый взнос 50%")} className="adm-input" />
            </label>
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="furnished" defaultChecked={values.furnished} className="h-5 w-5 accent-brand-500" />
            <span className="font-bold text-ink">{t("С мебелью")}</span>
          </label>
          <fieldset>
            <legend className="adm-label">{t("Расстояния")}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {OBJECT_DISTANCES.map(([k, text]) => (
                <div key={k} className="flex items-end gap-2">
                  <label className="flex-1">
                    <span className="adm-hint mb-1.5 mt-0">{t(text)}</span>
                    <input name={`dist_${k}`} inputMode="decimal" defaultValue={values.dist[k].v} className="adm-input tabular-nums" />
                  </label>
                  <select name={`dist_${k}_unit`} defaultValue={values.dist[k].u} aria-label={t("{0}: единица", [t(text)])} className="adm-input w-24">
                    <option value="m">{t("м")}</option>
                    <option value="km">{t("км")}</option>
                  </select>
                </div>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="adm-card space-y-6">
          <Chips legend={t("Метки (по ним объект попадает в подборки сайта)")} name="tags" vocab={OBJECT_TAGS} values={values.tags} />
          <Chips legend={t("Инфраструктура")} name="features" vocab={OBJECT_FEATURES} values={values.features} />
          <Chips legend={t("Вид из окон")} name="views" vocab={OBJECT_VIEWS} values={values.views} />
          <Chips legend={t("Отопление и кондиционер")} name="heating" vocab={OBJECT_HEATING} values={values.heating} />
        </section>

        <section className="adm-card space-y-5">
          <ObjectAi />
          <label className="block">
            <span className="adm-label">{t("Описание")}</span>
            <textarea name="description" rows={10} defaultValue={values.description} className="adm-input leading-relaxed" placeholder={t("Расположение, инфраструктура комплекса, условия покупки. Каждый абзац с новой строки.")} />
          </label>
          <label className="block">
            <span className="adm-label">{t("Ссылка на карту")}</span>
            <input name="map_url" type="url" defaultValue={values.map_url} placeholder="https://maps.app.goo.gl/…" className="adm-input" />
            <span className="adm-hint">{t("Google или Яндекс Карты. Карта с этой точкой появится на странице объекта в течение нескольких минут.")}</span>
          </label>
        </section>

        <section className="adm-card space-y-5">
          <div>
            <h2 className="text-base font-black text-ink">{t("Английская версия")}</h2>
            <p className="adm-hint">{t("Без английского описания страница объекта на /en/ закрыта от поиска и не попадает в sitemap. Название, характеристики и список инфраструктуры переводятся сами.")}</p>
          </div>
          <label className="block">
            <span className="adm-label">{t("Подзаголовок (EN)")}</span>
            <input name="title_en" defaultValue={values.title_en} maxLength={200} placeholder="For example: Sea-view 2+1 apartment in a complex with a pool" className="adm-input" />
          </label>
          <label className="block">
            <span className="adm-label">{t("Описание (EN)")}</span>
            <textarea name="description_en" rows={8} defaultValue={values.description_en} className="adm-input leading-relaxed" placeholder="Location, complex facilities, purchase terms. One paragraph per line." />
          </label>
        </section>

        <section className="adm-card space-y-5">
          <div>
            <h2 className="text-base font-black text-ink">{t("Версия на фарси")}</h2>
            <p className="adm-hint">{t("Без описания на фарси страница объекта на /fa/ закрыта от поиска и не попадает в sitemap. Название, характеристики и список инфраструктуры переводятся сами.")}</p>
          </div>
          <label className="block">
            <span className="adm-label">{t("Подзаголовок (фарси)")}</span>
            <input name="title_fa" dir="rtl" lang="fa" defaultValue={values.title_fa} maxLength={200} className="adm-input" />
          </label>
          <label className="block">
            <span className="adm-label">{t("Описание (фарси)")}</span>
            <textarea name="description_fa" dir="rtl" lang="fa" rows={8} defaultValue={values.description_fa} className="adm-input leading-relaxed" />
          </label>
        </section>

        <section className="adm-card space-y-5">
          <div>
            <h2 className="text-base font-black text-ink">{t("Версия на немецком")}</h2>
            <p className="adm-hint">{t("Без описания на немецком страница объекта на /de/ закрыта от поиска и не попадает в sitemap. Название, характеристики и список инфраструктуры переводятся сами.")}</p>
          </div>
          <label className="block">
            <span className="adm-label">{t("Подзаголовок (немецкий)")}</span>
            <input name="title_de" lang="de" defaultValue={values.title_de} maxLength={200} className="adm-input" />
          </label>
          <label className="block">
            <span className="adm-label">{t("Описание (немецкий)")}</span>
            <textarea name="description_de" lang="de" rows={8} defaultValue={values.description_de} className="adm-input leading-relaxed" />
          </label>
        </section>

        <section className="adm-card">
          <PhotoField name="photos" initial={values.photos} folder="objects" label={t("Фотографии (первое — главное)")} />
        </section>
      </div>

      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <div className="adm-card space-y-4">
          <fieldset>
            <legend className="adm-label">{t("Статус")}</legend>
            <div className="mt-1 grid gap-2">
              {STATUSES.map(([value, title, note]) => (
                <label key={value} className="flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 ring-slate-200 has-[:checked]:bg-brand-50 has-[:checked]:ring-2 has-[:checked]:ring-brand-500">
                  <input type="radio" name="status" value={value} defaultChecked={status === value} className="mt-1 h-4 w-4 accent-brand-500" />
                  <span>
                    <span className="block font-black text-ink">{t(title)}</span>
                    <span className="text-sm text-slate-500">{t(note)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <Submit className="w-full">{values.id ? t("Сохранить изменения") : t("Создать объект")}</Submit>
          <p className="adm-hint">{t("После сохранения сайт обновляется в течение минуты.")}</p>
          {values.source && <p className="adm-hint">{t("Перенесён со старого сайта.")}</p>}
        </div>
      </aside>
    </ActionForm>
  );
}
