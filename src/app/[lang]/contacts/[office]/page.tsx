import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllProperties, objects, toCard } from "@/lib/api";
import { MIN_SANE_EUR, TYPES, geoIndex, listingPath, popular, priceOf, stats } from "@/lib/catalog";
import { CONTACTS, RATINGS, lineOf } from "@/lib/contacts";
import { absUrl } from "@/lib/domains";
import { plural } from "@/lib/format";
import { alternates } from "@/lib/i18n";
import { curLang, setLang, tr, notRu, locale } from "@/lib/lang";
import { LEADER_SLUG } from "@/lib/leader";
import { googleRoute, hoursLine, officeFaq, officePage, type OfficePage } from "@/lib/office-pages";
import { OFFICES, isOffice } from "@/lib/offices";
import { R } from "@/lib/routes";
import { serviceHref, servicesHere } from "@/lib/services";
import { JsonLd, SITE_URL, officeLd } from "@/lib/site";
import { officeTeam } from "@/lib/team";
import { seoFor, withSeo } from "@/lib/admin/seo";
import CopyAddress from "@/components/CopyAddress";
import LeadForm from "@/components/LeadForm";
import MemberContacts from "@/components/MemberContacts";
import PropertyCard from "@/components/PropertyCard";
import { Breadcrumbs, Faq, LinkBlock } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";

type Props = { params: Promise<{ lang: string; office: string }> };

export const generateStaticParams = () => OFFICES.map((o) => ({ office: o.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, office } = await params;
  setLang(lang);
  if (!isOffice(office)) return {};
  const p = officePage(office);
  const url = R.office(office);
  const title = tr(`Агентство недвижимости ${p.where}: офис AZPO Estate`, `Real estate agency ${p.where}: the AZPO Estate office`, { fa: `مشاور املاک فارسی‌زبان ${p.where} | دفتر AZPO Estate`, de: `Immobilienagentur ${p.where}: Büro von AZPO Estate` });
  const description = tr(
    `Агентство недвижимости AZPO Estate ${p.where}: адрес офиса, часы работы, фото, сотрудники, дорога из аэропорта и объекты рядом. Компания работает с 2003 года.`,
    `AZPO Estate, a real estate agency ${p.where}: office address, opening hours, photos, people, the way from the airport and property nearby. In business since 2003.`, { fa: `AZPO Estate، مشاور املاک ${p.where}: آدرس دفتر، ساعت کاری، عکس‌ها، کارکنان، مسیر از فرودگاه و املاک نزدیک. از سال 2003.`, de: `AZPO Estate, Immobilienagentur ${p.where}: Adresse, Öffnungszeiten, Fotos, Team, Weg vom Flughafen und Immobilien in der Nähe. Seit 2003.` },
  );
  return withSeo({ title: { absolute: title }, description, alternates: alternates(url), openGraph: { title, description, url, images: [p.office.photo] } }, await seoFor(url));
}

const h2 = "text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl";
const textLink = "font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";
const CAROUSEL = "(max-width: 640px) 80vw, (max-width: 1024px) 50vw, 400px";

const WAY: Record<OfficePage["way"][number]["icon"], string> = {
  plane: "M10.5 13.5 3 11l1.5-1.5 7 .5 4.6-4.6a1.8 1.8 0 0 1 2.5 2.5L14 12.5l.5 7L13 21l-2.5-7.5zM8 15l-2.5 2.5",
  pin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  bus: "M5 5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5V17H5zM5 12h14M7.5 17v2.5M16.5 17v2.5M8 14.5h.01M16 14.5h.01",
  car: "M4 13l2-6h12l2 6v4H4zM4 13h16M6 17v2M18 17v2M7.5 15h.01M16.5 15h.01",
};

export default async function OfficeView({ params }: Props) {
  const { lang, office } = await params;
  setLang(lang);
  if (!isOffice(office)) notFound();
  const p = officePage(office);
  const o = p.office;
  const url = R.office(office);
  const other = CONTACTS.offices.find((x) => x.id !== o.id)!;
  const [all, people, seo] = await Promise.all([getAllProperties(), officeTeam(office), seoFor(url)]);

  const inCity = all.filter((x) => x.city === o.id);
  const st = stats(inCity);
  const homes = TYPES.filter((t) => t.residential).map((t) => t.api);
  const shown = inCity.filter((x) => x.images.length > 0 && !x.isProject && (x.priceEur ?? 0) >= MIN_SANE_EUR && x.types.some((t) => homes.includes(t)));
  const close = shown.filter((x) => x.districtSlug && p.near.includes(x.districtSlug));
  const near = close.length >= 3;
  const pool = [...(near ? close : shown)].sort((a, b) => b.id - a.id);
  const picks = pool.slice(0, pool.length < 6 ? 3 : 6).map((x) => toCard(x));
  const links = inCity.length ? popular(all, { city: o.id, page: 1 }, geoIndex(all)).slice(0, 8) : [];

  const few = people.length < 3;
  const services = servicesHere().filter((s) => s.slug !== "transfer");

  const ratings = RATINGS.filter((r) => r.city === o.city);
  const hello = encodeURIComponent(tr(`Здравствуйте! Хочу приехать в офис ${p.where}.`, `Hello! I would like to visit your office ${p.where}.`, { fa: `سلام! می‌خواهم به دفتر شما ${p.where} مراجعه کنم.`, de: `Guten Tag! Ich möchte Ihr Büro ${p.where} besuchen.` }));

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Контакты", "Contacts"), href: R.contacts }, { name: tr(`Офис ${p.where}`, `${o.cityEn} office`, { fa: `دفتر ${tr(o.city, o.cityEn)}`, de: `Büro ${o.cityEn}` }), href: url }]} />
      <JsonLd data={{
        "@context": "https://schema.org",
        ...officeLd(o, absUrl(url)),
        image: [...p.gallery, p.cover].map((g) => `${SITE_URL}${g.src}`),
        areaServed: { "@type": "City", name: tr(o.city, o.cityEn) },
        ...(people.length ? { employee: people.map((m) => ({ "@type": "Person", name: tr(m.name, m.nameEn), jobTitle: tr(m.role, m.roleEn) })) } : {}),
      }} />

      <header className="grid gap-3 lg:grid-cols-[1.05fr_1fr] lg:gap-5">
        <div className="flex flex-col rounded-[32px] bg-white p-6 sm:p-10 lg:rounded-[40px]">
          <p className="eyebrow text-brand-500/90">AZPO Estate</p>
          <h1 className="mt-3 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-ink sm:text-5xl">
            {seo?.h1 || <>{tr("Агентство недвижимости", "Real estate agency")} <span className="slant">{p.where}</span></>}
          </h1>
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-slate-600 sm:text-lg">{seo?.intro || p.lead}</p>
          <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-[1.4fr_1fr]">
            <div>
              <dt className="text-[13px] font-bold text-slate-600">{tr("Адрес", "Address")}</dt>
              <dd className="mt-1 font-bold leading-snug text-ink">{tr(o.addressRu, o.address)}</dd>
              {!notRu() && <dd className="mt-1 text-[13px] text-slate-600">{o.address}</dd>}
              <dd className="mt-2.5"><CopyAddress address={o.address} /></dd>
            </div>
            <div>
              <dt className="text-[13px] font-bold text-slate-600">{tr("Часы работы", "Opening hours")}</dt>
              {hoursLine().split(", ").map((h) => <dd key={h} className="mt-1 font-bold tabular-nums text-ink">{h}</dd>)}
              <dd className="mt-1 text-slate-600">{tr("Вс выходной", "Sun closed")}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-9">
            <a href="#visit" className="btn btn-primary">{tr("Записаться на встречу", "Book a meeting")}</a>
            <a href={`${lineOf(curLang()).whatsapp}?text=${hello}`} target="_blank" rel="noopener" className="btn bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
          </div>
        </div>
        <div className="relative order-first min-h-[250px] overflow-hidden rounded-[32px] bg-brand-900 sm:min-h-[400px] lg:order-none lg:min-h-[560px] lg:rounded-[40px]">
          <Image src={p.cover.src} alt={p.cover.alt} fill priority sizes="(max-width: 1024px) 100vw, 640px" className="object-cover object-[60%_50%]" />
        </div>
      </header>

      {ratings.length > 0 && (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:mt-5 lg:grid-cols-3 lg:gap-5">
          {ratings.map((r) => (
            <li key={r.id}>
              <a href={r.url} target="_blank" rel="noopener" className="group flex h-full items-center gap-4 rounded-[24px] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(22_52_87/0.7)]">
                <span className="text-3xl font-bold tabular-nums text-ink">{r.value.toLocaleString(locale(), { minimumFractionDigits: 1 })}</span>
                <span>
                  <span className="block font-bold text-ink group-hover:text-brand-500">{tr(`${r.src} Карты`, `${r.srcEn} Maps`, { fa: `نقشهٔ ${r.srcEn}`, de: `${r.srcEn} Maps` })}</span>
                  <span className="block text-sm text-slate-600">{r.reviews ? tr(`${r.count} ${plural(r.count, ["отзыв", "отзыва", "отзывов"])} об этом офисе`, `${r.count} reviews of this office`, { fa: `${r.count} نظر دربارهٔ این دفتر`, de: `${r.count} Rezensionen zu diesem Büro` }) : tr(`${r.count} ${plural(r.count, ["оценка", "оценки", "оценок"])} этого офиса`, `${r.count} ratings of this office`, { fa: `${r.count} امتیاز برای این دفتر`, de: `${r.count} Bewertungen dieses Büros` })}</span>
                </span>
              </a>
            </li>
          ))}
          <li className={ratings.length === 1 ? "lg:col-span-2" : "sm:col-span-2 lg:col-span-1"}>
            <Link href={R.about} className="group flex h-full items-center gap-4 rounded-[24px] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(22_52_87/0.7)]">
              <span className="text-3xl font-bold tabular-nums text-ink">2003</span>
              <span>
                <span className="block font-bold text-ink group-hover:text-brand-500">{tr("Год основания AZPO", "The year AZPO started")}</span>
                <span className="block text-sm text-slate-600">{tr("Лицензия Министерства торговли № 0703734", "Ministry of Trade licence no. 0703734")}</span>
              </span>
            </Link>
          </li>
        </ul>
      )}

      <section aria-labelledby="way-h" className="pt-14 sm:pt-20">
        <h2 id="way-h" className={h2}>{tr("Как доехать до офиса", "How to get to the office")}</h2>
        <div className="mt-6 grid overflow-hidden rounded-[32px] bg-white lg:grid-cols-[1fr_1.15fr] lg:rounded-[40px]">
          <div className="p-6 sm:p-10">
            <ul className="space-y-5">
              {p.way.map((w) => (
                <li key={w.name} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-sand text-brand-500">
                    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={WAY[w.icon]} /></svg>
                  </span>
                  <span>
                    <span className="block font-bold text-ink">{w.name}</span>
                    <span className="block text-pretty text-slate-600">{w.text}</span>
                    {w.from && <a href={googleRoute(p.id, w.from)} target="_blank" rel="noopener" className={`mt-1 inline-block text-sm ${textLink}`}>{tr("Маршрут из аэропорта", "Route from the airport")}</a>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-slate-600">{tr("Время по Google Картам, без пробок.", "Driving times from Google Maps, without traffic.")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={p.google} target="_blank" rel="noopener" className="btn btn-primary">{tr("Маршрут в Google Картах", "Directions in Google Maps")}</a>
              {!notRu() && <a href={p.yandex} target="_blank" rel="noopener" className="btn btn-ghost">В Яндекс Картах</a>}
            </div>
            <p className="mt-6 text-pretty text-slate-600">{tr("Можем встретить в аэропорту на своей машине: ", "We can meet you at the airport in our own car: ")}<Link href={R.transfer} className={textLink}>{tr("заказать трансфер", "book a transfer")}</Link>.</p>
          </div>
          <a href={o.map} target="_blank" rel="noopener" aria-label={tr(`Офис ${p.where} на карте`, `The ${o.cityEn} office on the map`, { fa: `دفتر ${tr(o.city, o.cityEn)} روی نقشه`, de: `Das Büro in ${o.cityEn} auf der Karte` })} className="group relative order-first block min-h-[260px] overflow-hidden bg-brand-100 sm:min-h-[340px] lg:order-none">
            <Image src={o.mapImg} alt="" fill sizes="(max-width: 1024px) 100vw, 680px" className={`object-cover ${p.id === "alanya" ? "object-[36%_50%]" : "object-[18%_40%]"}`} />
            <span className="absolute bottom-4 end-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-brand-500 shadow-[0_10px_30px_-12px_rgb(22_52_87/0.6)] transition-colors group-hover:bg-brand-500 group-hover:text-white">{tr("Открыть карту", "Open the map")} <span aria-hidden>↗</span></span>
          </a>
        </div>
      </section>

      <section aria-labelledby="photos-h" className="pt-14 sm:pt-20">
        <h2 id="photos-h" className={h2}>{tr("Как выглядит офис", "What the office looks like")}</h2>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[240px] lg:grid-cols-4">
          {p.gallery.map((g, i) => (
            <li key={g.src} className={`relative overflow-hidden rounded-[24px] bg-brand-100 lg:rounded-[32px] ${i === 0 ? "col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto" : i === 3 ? "col-span-2 aspect-[16/9] lg:aspect-auto" : "aspect-[4/3] lg:aspect-auto"}`}>
              <Image src={g.src} alt={g.alt} fill sizes={i === 0 || i === 3 ? "(max-width: 1024px) 100vw, 620px" : "(max-width: 1024px) 50vw, 310px"} className="object-cover" />
            </li>
          ))}
        </ul>
      </section>

      {people.length > 0 && (
        <section aria-labelledby="people-h" className="pt-14 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="people-h" className={h2}>{tr("Кто работает в этом офисе", "Who works at this office")}</h2>
            <Link href={R.team} className={textLink}>{tr("Вся команда AZPO", "The whole AZPO team")}</Link>
          </div>
          {/* A few people: wide cards with the photo beside the text; more: the grid of the team page. */}
          <ul className={`mt-6 grid gap-3 sm:gap-4 ${few ? "lg:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
            {people.map((m) => (
              <li key={m.id} className={`relative ${few ? "flex items-center gap-5 rounded-[28px] bg-white p-3 pe-5 sm:gap-8" : ""}`}>
                <div className={`relative overflow-hidden rounded-[20px] bg-brand-100 ${few ? "aspect-[4/5] w-32 shrink-0 sm:w-48" : "aspect-[4/5]"}`}>
                  <Image src={m.photo} alt={tr(m.name, m.nameEn)} fill sizes={few ? "(max-width: 640px) 128px, 192px" : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"} className="object-cover" />
                </div>
                <div>
                  <h3 className={`font-bold leading-tight text-ink ${few ? "text-lg sm:text-2xl" : "mt-3"}`}>{m.leader ? <Link href={R.member(LEADER_SLUG)} className="after:absolute after:inset-0 hover:text-brand-500">{tr(m.name, m.nameEn)}</Link> : tr(m.name, m.nameEn)}</h3>
                  <p className="mt-1 text-sm text-slate-600">{tr(m.role, m.roleEn)}</p>
                  <MemberContacts m={m} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {picks.length > 0 && (
        <section aria-labelledby="near-h" className="pt-14 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="near-h" className={h2}>{near ? tr("Объекты рядом с офисом", "Property near the office") : tr(`Объекты ${p.where}`, `Property ${p.where}`, { fa: `املاک ${p.where}`, de: `Immobilien ${p.where}` })}</h2>
            <Link href={listingPath({ city: o.id })} className={textLink}>{tr(`Весь каталог ${p.where}: ${objects(st.n)}`, `The whole catalogue ${p.where}: ${objects(st.n)}`, { fa: `همهٔ املاک ${p.where}: ${objects(st.n)}`, de: `Der ganze Katalog ${p.where}: ${objects(st.n)}` })}</Link>
          </div>
          <p className="mt-3 max-w-3xl text-pretty text-slate-600">
            {near && p.nearText} {st.min && tr(`Цены ${p.where} начинаются от ${priceOf(st.min)}.`, `Prices ${p.where} start from ${priceOf(st.min)}.`, { fa: `قیمت‌ها ${p.where} از ${priceOf(st.min)} شروع می‌شود.`, de: `Die Preise ${p.where} beginnen bei ${priceOf(st.min)}.` })}
          </p>
          <ul className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-3">
            {picks.map((x) => <li key={x.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><PropertyCard p={x} sizes={CAROUSEL} /></li>)}
          </ul>
          <LinkBlock id="links-h" title={tr(`Что ищут ${p.where}`, `What people look for ${p.where}`, { fa: `پرجست‌وجوترین املاک ${p.where}`, de: `Was ${p.where} am häufigsten gesucht wird` })} items={links} />
        </section>
      )}

      <section aria-labelledby="help-h" className="pt-14 sm:pt-20">
        <h2 id="help-h" className={h2}>{tr("С чем поможем в офисе", "What we help with at the office")}</h2>
        <ul className={`mt-6 grid grid-cols-2 gap-3 sm:gap-4 ${services.length % 4 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
          {services.map((s) => (
            <li key={s.slug} className="group relative rounded-[24px] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgb(22_52_87/0.7)]">
              <h3 className="text-pretty font-bold leading-snug text-ink sm:text-lg"><Link href={serviceHref(s.slug, R)} className="after:absolute after:inset-0 after:rounded-[24px] group-hover:text-brand-500">{s.name}</Link></h3>
              <p className="mt-2 hidden text-pretty text-[15px] leading-relaxed text-slate-600 sm:block">{s.short}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="visit" aria-labelledby="visit-h" className="scroll-mt-28 pt-14 sm:pt-20">
        <div className="grid overflow-hidden rounded-[32px] bg-brand-500 text-white lg:grid-cols-2 lg:rounded-[40px]">
          <div className="p-6 sm:p-10">
            <h2 id="visit-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr(`Встреча в офисе ${p.where}`, `A meeting at the ${o.cityEn} office`, { fa: `قرار ملاقات در دفتر ${tr(o.city, o.cityEn)}`, de: `Termin im Büro ${o.cityEn}` })}</h2>
            <p className="mb-6 mt-3 max-w-lg text-pretty text-white/85">{tr("Оставьте номер: эксперт свяжется с вами, спросит, что вы ищете, и подготовит варианты к встрече.", "Leave your number: an expert will contact you, ask what you are looking for and prepare options for the meeting.")}</p>
            <LeadForm form="contacts" dark context={tr(`Встреча в офисе ${p.where}`, `A meeting at the ${o.cityEn} office`, { fa: `قرار ملاقات در دفتر ${tr(o.city, o.cityEn)}`, de: `Termin im Büro ${o.cityEn}` })} />
          </div>
          <Link href={R.office(other.id)} className="group relative order-last block min-h-[240px] bg-brand-900 lg:min-h-0">
            <Image src={other.photo} alt="" fill sizes="(max-width: 1024px) 100vw, 620px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(14_32_56/0.88))]" />
            <span className="absolute inset-x-6 bottom-6 sm:inset-x-10 sm:bottom-9">
              <span className="block text-sm text-white/85">{tr("Удобнее в другом городе?", "Is another city easier for you?")}</span>
              <span className="mt-1 block text-2xl font-bold">{tr(`Офис в ${other.cityIn}`, `The ${other.cityEn} office`, { fa: `دفتر ${tr(other.city, other.cityEn)}`, de: `Büro ${other.cityEn}` })} {tr("→", "→")}</span>
              <span className="mt-1 block text-[15px] text-white/85">{tr(other.addressRu, other.address)}</span>
            </span>
          </Link>
        </div>
      </section>

      <Faq items={officeFaq(p)} />
    </div>
  );
}
