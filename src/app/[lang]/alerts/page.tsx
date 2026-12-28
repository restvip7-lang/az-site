import type { Metadata } from "next";
import AlertManage, { type MyAlert } from "@/components/AlertManage";
import AlertSetup from "@/components/AlertSetup";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { findFor, sayWhat, whatPath } from "@/lib/alert-query";
import { alertToken, alertsOf } from "@/lib/alerts";
import { getAllProperties } from "@/lib/api";
import { TYPES, geoIndex } from "@/lib/catalog";
import { cityName, districtName } from "@/lib/geo";
import { curLang, setLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ t?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: { absolute: tr("Подписка на новые объекты | AZPO Estate", "Subscription to new properties | AZPO Estate") },
    description: tr("Напишем на почту, когда в каталоге появится объект по вашему запросу.", "We will write to you when a property for your search appears in the catalogue."),
    robots: { index: false, follow: true },
    // The address of a subscriber's page holds its key: other sites must not get it.
    referrer: "no-referrer",
  };
}

const hide = (email: string) => email.replace(/^(.)(.*)(@.*)$/, (_, a: string, b: string, c: string) => `${a}${b.length > 1 ? "•••" : ""}${b.slice(-1)}${c}`);

export default async function Alerts({ params, searchParams }: Props) {
  setLang((await params).lang);
  const { t } = await searchParams;
  const all = await getAllProperties();
  const mine = t ? await alertsOf(t).catch(() => []) : [];
  const crumbs = [{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Подписка на новые объекты", "New property alerts"), href: R.alerts }];
  if (mine.length) {
    const list: MyAlert[] = mine.map((a) => ({
      token: alertToken(a), says: sayWhat(a.what), href: whatPath(a.what, curLang()), total: findFor(all, a.what).length,
      state: a.stopped_at ? "off" : a.confirmed_at ? "on" : "new",
    }));
    return (
      <div className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
        <Breadcrumbs items={crumbs} />
        <AlertManage list={list} mail={mine[0].channel === "email" ? hide(mine[0].address) : null} />
      </div>
    );
  }
  const geo = geoIndex(all);
  const cities = [...geo.cities].sort((a, b) => b[1].count - a[1].count).map(([slug, c]) => ({
    value: slug, label: cityName(slug),
    districts: [...c.districts].sort((a, b) => b[1].count - a[1].count).map(([s, d]) => ({ value: s, label: districtName(s, d.name) })),
  }));
  return (
    <div className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
      <Breadcrumbs items={crumbs} />
      <h1 className="text-balance text-[1.75rem] font-bold leading-tight text-ink sm:text-4xl">{tr("Узнайте о новом объекте первым", "Be the first to hear about a new property")}</h1>
      <p className="mt-3 max-w-2xl text-pretty text-slate-600">
        {t ? tr("Ссылка устарела или подписка уже удалена. Подписаться заново можно здесь.", "The link is out of date or the subscription has been deleted. You can subscribe again here.")
          : tr("Выберите, что ищете. Когда такой объект появится в каталоге, пришлём письмо с фото и ценой.", "Choose what you are looking for. When such a property appears in the catalogue, we will send a letter with photos and the price.")}
      </p>
      <div className="mt-8 rounded-[30px] bg-white p-5 sm:p-8"><AlertSetup cities={cities} types={TYPES.map((x) => ({ value: x.slug, label: x.name }))} /></div>
    </div>
  );
}
