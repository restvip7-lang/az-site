import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getAllProperties, getPropertyDetails, toCard, type Property } from "@/lib/api";
import { listingPath } from "@/lib/catalog";
import { objects, money } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { cardPath, objectName, roomsLabel } from "@/lib/paths";
import { R } from "@/lib/routes";
import { comma, setLang, tr, curLang, locale } from "@/lib/lang";
import { TAG_EN } from "@/lib/vocab-en";
import PropertyCard from "@/components/PropertyCard";
import Price from "@/components/Price";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { FavActions, FavCompare, FavEmptyGate, FavSync, type CmpItem } from "@/components/FavTools";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: { absolute: tr("Избранное | AZPO Estate", "Favourites | AZPO Estate") },
    description: tr("Сохранённые объекты: сравнение по цене, площади и расстоянию до моря, отправка подборки специалисту AZPO.", "Saved properties: compare price, area and distance to the sea, and send the selection to an AZPO specialist."),
    robots: { index: false, follow: true },
  };
}

const parseIds = (v: unknown) =>
  [...new Set(String(v ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 30);

const FEATURE_TAGS: [string, string][] = [
  ["Первая линия", "первая линия"], ["Вид на море", "вид на море"], ["Под Гражданство", "под гражданство"], ["Под ВНЖ", "под ВНЖ"],
  ["Новостройка", "новостройка"], ["Вторичное жилье", "вторичное жильё"], ["От застройщика", "от застройщика"],
];

/** "450 м" / "1.2 км" / "1,200 m" → metres, for "closest is best". */
function metres(v: string | null) {
  const m = v && /([\d.,]+)\s*(км|м|km|m)\b/i.exec(v);
  if (!m) return null;
  const latin = /[a-z]/i.test(m[2]);
  // English numbers use a comma for thousands, Russian ones for decimals.
  const n = Number(latin ? m[1].replaceAll(",", "") : m[1].replace(",", "."));
  return Number.isFinite(n) ? Math.round(/^(км|km)$/i.test(m[2]) ? n * 1000 : n) : null;
}

const rows = (): { label: string; best?: "min" | "max" }[] => [
  { label: tr("Цена", "Price"), best: "min" },
  { label: tr("Цена за м²", "Price per m²"), best: "min" },
  { label: tr("Район", "Area", { fa: "محله", de: "Stadtteil" }) },
  { label: tr("Тип", "Type") },
  { label: tr("Планировка", "Layout") },
  { label: tr("Площадь", "Size"), best: "max" },
  { label: tr("Санузлы", "Bathrooms") },
  { label: tr("Этажность", "Floors in building") },
  { label: tr("Год постройки или сдачи", "Year built or completion") },
  { label: tr("До моря", "To the sea"), best: "min" },
  { label: tr("До аэропорта", "To the airport"), best: "min" },
  { label: tr("Мебель", "Furniture") },
  { label: tr("Особенности", "Features") },
];

export default async function Favorites({ params, searchParams }: Props) {
  setLang((await params).lang);
  const ROWS = rows();
  const sp = await searchParams;
  const ids = parseIds(sp.ids);
  // A link without my=1 is a selection somebody sent: it is shown as is and can be saved.
  const shared = ids.length > 0 && sp.my !== "1";
  const all = await getAllProperties();
  const byId = new Map(all.map((p) => [p.id, p]));
  const list = ids.map((id) => byId.get(id)).filter((p): p is Property => Boolean(p));
  const gone = ids.length - list.length;

  const sel = tr("Подборка", "Selection"), favs = tr("Избранное", "Favourites");
  const h1 = shared ? (list.length ? `${sel}: ${objects(list.length)}` : sel) : list.length ? `${favs} · ${list.length}` : favs;
  const crumbs = [{ name: tr("Главная", "Home"), href: R.home }, { name: favs, href: R.favorites }];

  if (!list.length) {
    const fresh = all.filter((p) => !p.isProject && p.images.length).slice(0, 3).map((p) => toCard(p));
    return (
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
        {!shared && <FavSync current="" />}
        <Breadcrumbs items={crumbs} />
        <h1 className="text-balance text-[2rem] font-bold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl">{h1}</h1>
        <div className="mt-8">
          <FavEmptyGate wait={!shared}>
            <div className="rounded-[20px] bg-white p-6 sm:p-8">
              <p className="text-xl font-bold text-ink">{shared ? tr("Объекты из подборки больше не продаются", "The properties in this selection are no longer for sale") : tr("В избранном пока пусто", "Your favourites list is empty")}</p>
              <p className="mt-2 max-w-xl text-pretty text-slate-600">{tr("Нажимайте ♡ на карточках объектов: они появятся здесь, их можно будет сравнить и отправить специалисту AZPO одной ссылкой.", "Tap ♡ on property cards: they will appear here, and you can compare them and send them to an AZPO specialist with one link.")}</p>
              <Link href={R.sale} className="btn btn-primary mt-5">{tr("Перейти в каталог", "Go to listings")}</Link>
            </div>
            {fresh.length > 0 && (
              <section aria-labelledby="fresh-h" className="mt-12">
                <h2 id="fresh-h" className="mb-6 flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {tr("Начните с этих объектов", "Start with these properties")}
                </h2>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{fresh.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
              </section>
            )}
          </FavEmptyGate>
        </div>
      </div>
    );
  }

  const details = await Promise.all(list.map((p) => getPropertyDetails(p.id)));
  const items: CmpItem[] = list.map((p, i) => {
    const d = details[i];
    const fact = (label: string) => d?.facts.find(([k]) => k === label)?.[1] ?? null;
    const pm = p.priceEur && p.area && !p.priceMax ? Math.round(p.priceEur / p.area) : null;
    const where = p.districtSlug ? districtName(p.districtSlug, p.district) : cityName(p.city);
    const tags = FEATURE_TAGS.filter(([t]) => p.tags.includes(t)).map(([t, l]) => (TAG_EN[t] ? tr(l, TAG_EN[t]) : l));
    const sea = fact(tr("До моря", "To the sea")), air = fact(tr("До аэропорта", "To the airport"));
    return {
      id: p.id,
      chip: `ID ${p.id} · ${[roomsLabel(p), where].filter(Boolean).join(comma(curLang()))}`,
      head: (
        <>
          <Link href={cardPath(p)} className="group block">
            <span className="relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-brand-100">
              {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="240px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />}
            </span>
            <span className="mt-3 line-clamp-2 block text-pretty font-bold leading-snug text-ink group-hover:text-brand-500">{toCard(p).title}</span>
          </Link>
          <span className="mt-1 block text-xs font-bold tabular-nums text-slate-500">ID {p.id}</span>
        </>
      ),
      cells: [
        <>{p.priceMax ? tr("от ", "from ") : ""}<Price value={p.price} currency={p.currency} /></>,
        pm ? (curLang() === "fa" ? money(pm) : `${pm.toLocaleString(locale())} €`) : "—",
        <Link key="d" href={listingPath({ city: p.city, district: p.districtSlug ?? undefined })} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">
          {p.districtSlug ? `${where}${comma(curLang())}${cityName(p.city)}` : where}
        </Link>,
        toCard(p).badge ?? "—",
        roomsLabel(p) || "—",
        p.area ? `${p.priceMax ? tr("от ", "from ") : ""}${p.area} ${tr("м²", "m²")}` : "—",
        p.bathrooms ? String(p.bathrooms) : "—",
        fact(tr("Этажность", "Floors in building")) ?? "—",
        fact(tr("Год сдачи", "Completion")) ?? fact(tr("Год постройки", "Year built")) ?? "—",
        sea ?? "—",
        air ?? "—",
        fact(tr("Мебель", "Furniture")) ?? "—",
        tags.length ? tags.join(comma(curLang())) : "—",
      ],
      vals: [p.priceEur, pm, null, null, null, p.priceMax ? null : p.area, null, null, null, metres(sea), metres(air), null, null],
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      {!shared && <FavSync current={ids.join(",")} />}
      <Breadcrumbs items={crumbs} />
      <h1 className="text-balance text-[2rem] font-bold leading-[1.05] tracking-[-0.035em] text-ink sm:text-5xl">{h1}</h1>
      <p className="mt-3 max-w-2xl text-pretty text-lg text-ink/75">
        {shared
          ? tr("Вам прислали подборку объектов AZPO. Сохраните её в своё избранное, чтобы вернуться позже, или обсудите со специалистом.", "Someone sent you a selection of AZPO properties. Save it to your favourites to come back later, or discuss it with a specialist.")
          : tr("Сравните объекты по цене, площади и расстоянию до моря и отправьте подборку специалисту AZPO одной ссылкой.", "Compare properties by price, area and distance to the sea, and send the selection to an AZPO specialist with one link.")}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <FavActions items={list.map((p) => ({ id: p.id, name: objectName(p), href: cardPath(p) }))} shared={shared} />
        {gone > 0 && <p className="text-sm text-slate-500">{gone === 1 ? tr("Один объект уже снят с продажи.", "One property is no longer for sale.") : tr(`Объектов снято с продажи: ${gone}.`, `Properties no longer for sale: ${gone}.`, { fa: `املاکی که دیگر برای فروش عرضه نمی‌شوند: ${gone}.`, de: `Nicht mehr im Verkauf: ${gone}.` })}</p>}
      </div>

      {items.length >= 2 && (
        <section id="compare" aria-labelledby="cmp-h" className="mt-10 scroll-mt-24">
          <h2 id="cmp-h" className="flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {tr("Сравнение", "Comparison")}
          </h2>
          <p className="mt-2 text-sm text-slate-600">{items.length > 2 ? tr("Отметьте до 4 объектов. ", "Select up to 4 properties. ") : ""}{tr("Лучшее значение в строке выделено.", "The best value in each row is highlighted.")}</p>
          <div className="mt-4"><FavCompare key={ids.join(",")} items={items} rows={ROWS} shared={shared} /></div>
        </section>
      )}

      <section aria-labelledby="list-h" className="mt-12">
        <h2 id="list-h" className="mb-6 flex items-center gap-3 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {shared ? tr("Объекты подборки", "Properties in the selection") : tr("Сохранённые объекты", "Saved properties")}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={toCard(p)} />)}</div>
        {items.length === 1 && <p className="mt-6 text-slate-600">{tr("Добавьте ещё хотя бы один объект, чтобы сравнить их рядом.", "Add at least one more property to compare them side by side.")} <Link href={R.sale} className="font-bold text-brand-500 underline decoration-sky decoration-2 underline-offset-4">{tr("Каталог", "Listings")}</Link></p>}
      </section>
    </div>
  );
}
