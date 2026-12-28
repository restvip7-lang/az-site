import Link from "next/link";
import { canChange, requireArea } from "@/lib/admin/auth";
import { exclusiveObjects, listObjects, type ExclusiveRow } from "@/lib/admin/objects";
import { adminFmt, adminLang, adminT } from "@/lib/admin/i18n/server";
import { CONTRACT_WARN, MARKET_DAYS, contractDays, exclusiveNow, gainOf, marketAge, type ExclusiveKind } from "@/lib/exclusive";
import { formatPrice } from "@/lib/format";
import { cityName, districtName, districtSlug } from "@/lib/geo";
import PageHead from "@/components/admin/PageHead";
import ReadOnly from "@/components/admin/ReadOnly";
import PressButton from "@/components/admin/PressButton";
import { setExclusiveAction } from "../../../exclusive-actions";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Эксклюзивы") };
}

type Found = Awaited<ReturnType<typeof listObjects>>["rows"][number];

export default async function Exclusive({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const t = await adminT();
  const { date } = await adminFmt();
  const gl = (await adminLang()) === "ru" ? "ru" : "en";
  const me = await requireArea("objects");
  const q = (await searchParams).q?.trim().slice(0, 100) ?? "";
  const [marked, found] = await Promise.all([exclusiveObjects(), q ? listObjects({ q }) : null]);
  const shown = marked.filter((o) => o.published && !o.sold_at && exclusiveNow(o)).length;

  const about = (o: Found | ExclusiveRow) => {
    const slug = districtSlug(o.district);
    return [`ID ${o.id}`, `${cityName(o.city, gl)}${slug ? `, ${districtName(slug, o.district, gl)}` : ""}`, o.price ? formatPrice(Number(o.price), o.currency) : t("по запросу")].join(" · ");
  };
  const photo = (o: Found | ExclusiveRow) => o.photos[0]
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={o.photos[0]} alt="" className="h-14 w-20 shrink-0 rounded-[10px] bg-sand object-cover" />
    : <span className="h-14 w-20 shrink-0 rounded-[10px] bg-sand" />;
  /** One form per button: a form action does not get the pressed button's name and value. */
  const set = (id: number, kind: ExclusiveKind, label: string, cls: string) => (
    <form action={setExclusiveAction} className="shrink-0">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="q" value={q} />
      <PressButton className={cls}>{label}</PressButton>
    </form>
  );
  const kindName = (k: ExclusiveKind) => (k === "own" ? t("Наш объект") : t("Эксклюзив"));

  /** What staff should know or do about an object: [text, needs attention]. */
  const notes = (o: ExclusiveRow): [string, boolean][] => {
    const out: [string, boolean][] = [];
    if (o.sold_at) return [[t("Продан: на странице эксклюзивов его уже нет."), false]];
    if (!o.published) out.push([t("Черновик: появится на странице, когда вы его опубликуете."), true]);
    if (o.exclusive === "contract") {
      const left = contractDays(o.exclusive_until);
      if (left === null) out.push([t("Срок договора не указан"), false]);
      else if (left < 0) out.push([t("Договор закончился {0}: метки на сайте нет. Продлите дату или уберите объект.", [date(o.exclusive_until!)]), true]);
      else out.push([t("Договор до {0}, осталось дней: {1}", [date(o.exclusive_until!), left]), left <= CONTRACT_WARN]);
    }
    if (o.is_project) return out;
    const age = marketAge(o.market_at);
    const gain = gainOf(Number(o.price ?? 0), o.market ?? []);
    if (!o.market?.length || age === null) out.push([t("Сравнения цен нет"), false]);
    else if (age > MARKET_DAYS) out.push([t("Цены похожих проверены {0} дн. назад. Таблица скрыта, обновите цены.", [age]), true]);
    else if (gain) out.push([t("Сравнение на сайте: дешевле похожих на {0}", [formatPrice(gain, o.currency)]), age > MARKET_DAYS - 7]);
    else out.push([t("Сравнение не показываем: выгоды по цене нет или мало объявлений"), false]);
    return out;
  };

  return (
    <>
      <PageHead
        title={t("Эксклюзивы")}
        sub={t("Отметьте объект, и он сам появится на странице эксклюзивов, получит метку в каталоге и попадёт в фильтр. Сайт обновится в течение минуты.")}
        action={{ href: "/ru/turkey/sale/exclusive/", label: t("Страница на сайте ↗") }}
      />
      <ReadOnly when={!canChange(me, "objects")}>
        <section className="adm-card mb-6 max-w-5xl">
          <form role="search" className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
            <label>
              <span className="adm-label">{t("Найти любой объект")}</span>
              <input name="q" type="search" defaultValue={q} autoFocus={!q && !marked.length} placeholder={t("Номер, название, район или комплекс")} className="adm-input" />
            </label>
            <button type="submit" className="adm-btn adm-btn-primary">{t("Найти")}</button>
            {q && <Link href="/admin/objects/exclusive/" className="adm-btn adm-btn-ghost">{t("Сбросить")}</Link>}
          </form>
          <p className="adm-hint">{t("«Эксклюзив»: с собственником подписан договор. «Наш объект»: AZPO выкупила его и продаёт сама.")}</p>
          {found && (
            found.rows.length === 0 ? <p className="mt-4 text-slate-600">{t("Ничего не нашлось. Попробуйте номер объекта.")}</p> : (
              <ul className="mt-4 divide-y divide-brand-500/10">
                {found.rows.slice(0, 20).map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                    {photo(o)}
                    <span className="min-w-0 flex-1 basis-60">
                      <Link href={`/admin/objects/${o.id}/`} className="block truncate font-bold text-ink hover:text-brand-500">{o.title}</Link>
                      <span className="block text-sm text-slate-600">{about(o)}{o.sold_at ? ` · ${t("продан")}` : o.published ? "" : ` · ${t("черновик")}`}</span>
                    </span>
                    {o.exclusive
                      ? <><span className="adm-badge bg-brand-900 text-white">★ {kindName(o.exclusive)}</span>{set(o.id, "", t("Убрать"), "bg-sand text-ink")}</>
                      : <>{set(o.id, "contract", t("★ В эксклюзив"), "adm-btn-primary")}{set(o.id, "own", t("Наш объект"), "adm-btn-ghost")}</>}
                  </li>
                ))}
              </ul>
            )
          )}
          {found && found.total > 20 && <p className="adm-hint">{t("Показаны первые 20 из {0}. Уточните запрос.", [found.total])}</p>}
        </section>

        <h2 className="adm-h2 mb-3">{t("Сейчас на странице: {0}", [shown])}</h2>
        {marked.length === 0 ? (
          <p className="max-w-5xl rounded-[18px_6px_18px_6px] bg-white px-5 py-4 text-sm text-slate-600 ring-1 ring-brand-500/10">{t("Пока ни один объект не отмечен. Найдите его выше и нажмите «В эксклюзив».")}</p>
        ) : (
          <ul className="grid max-w-5xl gap-2">
            {marked.map((o) => (
              <li key={o.id} className="adm-card flex flex-wrap items-center gap-3 !p-3">
                {photo(o)}
                <span className="min-w-0 flex-1 basis-60">
                  <Link href={`/admin/objects/${o.id}/`} className="block truncate font-bold text-ink hover:text-brand-500">{o.title}</Link>
                  <span className="block text-sm text-slate-600">{about(o)}</span>
                  {notes(o).map(([text, act]) => <span key={text} className={`mt-0.5 block text-sm ${act ? "font-bold text-amber-800" : "text-slate-500"}`}>{text}</span>)}
                </span>
                <span className="adm-badge bg-brand-900 text-white">★ {kindName(o.exclusive)}</span>
                <Link href={`/admin/objects/${o.id}/#exclusive`} className="adm-btn adm-btn-ghost">{t("Договор и цены")}</Link>
                {set(o.id, "", t("Убрать"), "bg-sand text-ink")}
              </li>
            ))}
          </ul>
        )}
      </ReadOnly>
    </>
  );
}
