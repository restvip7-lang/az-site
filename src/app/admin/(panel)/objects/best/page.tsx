import { canChange, requireArea } from "@/lib/admin/auth";
import ReadOnly from "@/components/admin/ReadOnly";
import PageHead from "@/components/admin/PageHead";
import { ActionForm, Submit } from "@/components/admin/AdminUI";
import { homeBest } from "@/lib/admin/settings";
import { getAllProperties } from "@/lib/api";
import { BEST_MAX } from "@/lib/home-best";
import { formatPrice } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { cardPath } from "@/lib/paths";
import { addBestAction, moveBestAction, removeBestAction } from "../../../best-actions";
import { adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Лучшие на главной") };
}

export default async function Best() {
  const t = await adminT();
  const me = await requireArea("objects");
  const editable = canChange(me, "objects");
  const [ids, all] = await Promise.all([homeBest(), getAllProperties()]);
  const byId = new Map(all.map((p) => [p.id, p]));
  const place = (p: (typeof all)[number]) => [cityName(p.city), p.districtSlug ? districtName(p.districtSlug, p.district ?? undefined) : null].filter(Boolean).join(", ");
  return (
    <>
      <PageHead
        title={t("Лучшие предложения недели")}
        sub={t("Объекты в этом блоке на главной, по порядку. Свободные места (всего их {0}) сайт заполняет сам: готовое жильё с видом на море или под гражданство, по одному на район.", [BEST_MAX])}
      />
      <ReadOnly when={!editable}>
        {ids.length > 0 ? (
          <ol className="mb-6 grid max-w-4xl gap-2">
            {ids.map((id, i) => {
              const p = byId.get(id);
              return (
                <li key={id} className="adm-card flex items-center gap-3 !p-3">
                  <span className="w-5 shrink-0 text-center font-bold tabular-nums text-slate-500">{i + 1}</span>
                  {p?.images[0]
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={p.images[0]} alt="" className="h-14 w-20 shrink-0 rounded-[10px] bg-sand object-cover" />
                    : <span className="h-14 w-20 shrink-0 rounded-[10px] bg-sand" />}
                  <span className="min-w-0 flex-1">
                    {p ? (
                      <>
                        <a href={cardPath(p, "ru")} target="_blank" rel="noopener" className="block truncate font-bold text-ink hover:text-brand-500" data-tip={t("Открыть на сайте в новой вкладке")}>№ {id} · {p.title}</a>
                        <span className="block text-sm text-slate-600">{place(p)} · {formatPrice(p.price, p.currency, "ru")}</span>
                      </>
                    ) : (
                      <>
                        <span className="block font-bold text-ink">№ {id}</span>
                        <span className="block text-sm font-bold text-amber-800">{t("Нет на сайте (продан или снят): на главной не показывается.")}</span>
                      </>
                    )}
                  </span>
                  {/* One form per arrow: a form action does not get the pressed button's name and value. */}
                  <form action={moveBestAction} className="shrink-0">
                    <input type="hidden" name="id" value={id} />
                    <input type="hidden" name="dir" value="up" />
                    <button type="submit" disabled={i === 0} className="adm-icon bg-sand" aria-label={t("Выше")} data-tip={t("Поставить левее на главной")}>↑</button>
                  </form>
                  <form action={moveBestAction} className="shrink-0">
                    <input type="hidden" name="id" value={id} />
                    <input type="hidden" name="dir" value="down" />
                    <button type="submit" disabled={i === ids.length - 1} className="adm-icon bg-sand" aria-label={t("Ниже")} data-tip={t("Поставить правее на главной")}>↓</button>
                  </form>
                  <form action={removeBestAction} className="shrink-0">
                    <input type="hidden" name="id" value={id} />
                    <button type="submit" className="adm-icon bg-sand" aria-label={t("Убрать")} data-tip={t("Убрать из блока")} data-tip-end="">×</button>
                  </form>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mb-6 max-w-4xl rounded-[18px_6px_18px_6px] bg-white px-5 py-4 text-sm text-slate-600 ring-1 ring-brand-500/10">{t("Пока никто не выбран: на главной все места заполнены автоматически.")}</p>
        )}
        {ids.length < BEST_MAX && (
          <section className="adm-card max-w-4xl">
            <ActionForm action={addBestAction} resetOnOk className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
              <label>
                <span className="adm-label">{t("Номер объекта или название")}</span>
                <input name="id" required list="best-objects" autoComplete="off" placeholder="1234" className="adm-input" />
                <span className="adm-hint">{t("Начните вводить номер или название и выберите объект из подсказок.")}</span>
              </label>
              <datalist id="best-objects">
                {all.filter((p) => !ids.includes(p.id)).map((p) => <option key={p.id} value={p.id} label={`${p.title} · ${place(p)}`} />)}
              </datalist>
              <Submit>{t("Добавить")}</Submit>
            </ActionForm>
          </section>
        )}
      </ReadOnly>
    </>
  );
}
