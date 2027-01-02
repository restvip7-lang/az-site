"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { routes } from "@/lib/routes";
import { useLang, useTr } from "@/lib/use-lang";
import CopyAddress from "./CopyAddress";
import { MessengerIcon } from "./icons";

type Office = (typeof CONTACTS.offices)[number];

/** Contacts page: Alanya / Antalya switch, the office card and its map side by side. */
export default function Offices() {
  const t = useTr();
  const [id, setId] = useState<string>(CONTACTS.offices[0].id);
  const o = CONTACTS.offices.find((x) => x.id === id) ?? CONTACTS.offices[0];
  return (
    <div>
      <div role="tablist" aria-label={t("Офисы", "Offices")} className="inline-flex gap-1 rounded-full bg-white p-1 ring-1 ring-brand-500/10">
        {CONTACTS.offices.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            id={`office-tab-${x.id}`}
            aria-selected={x.id === id}
            aria-controls="office-panel"
            onClick={() => setId(x.id)}
            className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-bold transition-colors duration-150 ${x.id === id ? "bg-brand-500 text-white shadow-sm" : "text-brand-500 hover:bg-brand-50"}`}
          >
            <Pin />{t(x.city, x.cityEn)}
          </button>
        ))}
      </div>

      <div id="office-panel" role="tabpanel" aria-labelledby={`office-tab-${o.id}`} className="mt-5 grid overflow-hidden rounded-[32px] bg-white lg:grid-cols-[440px_1fr] lg:rounded-[40px]">
        <Card key={o.id} o={o} />
        <a href={o.map} target="_blank" rel="noopener" aria-label={t(`Офис в ${o.cityIn} на карте`, `${o.cityEn} office on the map`, { fa: `دفتر ${t(o.city, o.cityEn)} روی نقشه`, de: `Büro ${o.cityEn} auf der Karte` })} className="group relative order-first block min-h-[280px] overflow-hidden bg-brand-100 lg:order-none lg:min-h-[560px]">
          <Image key={o.mapImg} src={o.mapImg} alt="" fill sizes="(max-width: 1024px) 100vw, 800px" className="animate-fade object-cover object-[60%_50%]" />
          <span className="absolute bottom-4 end-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-brand-500 shadow-[0_10px_30px_-12px_rgb(22_52_87/0.6)] transition-colors group-hover:bg-brand-500 group-hover:text-white">
            {t("Открыть в Google Maps", "Open in Google Maps")} <span aria-hidden>↗</span>
          </span>
        </a>
      </div>
    </div>
  );
}

function Card({ o }: { o: Office }) {
  const t = useTr();
  const lang = useLang();
  const [shot, setShot] = useState(0);
  const route = "inline-flex items-center gap-1.5 text-sm font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500";
  return (
    <div className="flex flex-col p-5 sm:p-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-brand-100">
        <Image key={o.photos[shot]} src={o.photos[shot]} alt={t(`Офис AZPO, ${o.city}`, `AZPO office, ${o.cityEn}`, { fa: `دفتر AZPO، ${t(o.city, o.cityEn)}`, de: `AZPO-Büro, ${o.cityEn}` })} fill sizes="(max-width: 1024px) 100vw, 380px" className="animate-fade object-cover" />
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {o.photos.map((src, i) => (
          <button key={src} type="button" onClick={() => setShot(i)} aria-pressed={i === shot} aria-label={t(`Фото офиса ${i + 1} из ${o.photos.length}`, `Office photo ${i + 1} of ${o.photos.length}`, { fa: `عکس دفتر، ${i + 1} از ${o.photos.length}`, de: `Bürofoto ${i + 1} von ${o.photos.length}` })} className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-brand-100 ring-2 ring-transparent transition-[box-shadow,opacity] aria-[pressed=false]:opacity-70 aria-[pressed=false]:hover:opacity-100 aria-[pressed=true]:ring-brand-500">
            <Image src={src} alt="" fill sizes="90px" className="object-cover" />
          </button>
        ))}
      </div>
      <h3 className="mt-5 text-2xl font-bold tracking-tight text-ink"><Link href={routes(lang).office(o.id)} className="hover:text-brand-500">{t(`Офис в ${o.cityIn}`, `${o.cityEn} office`, { fa: `دفتر ${t(o.city, o.cityEn)}`, de: `Büro ${o.cityEn}` })}</Link></h3>
      <dl className="mt-4 space-y-4 text-[15px]">
        <div>
          <dt className="eyebrow text-brand-500/90">{t("Адрес", "Address")}</dt>
          <dd className="mt-1 font-bold leading-snug text-ink">{t(o.addressRu, o.address)}</dd>
          {t(o.address, "") && <dd className="mt-1 text-[13px] text-slate-600">{o.address}</dd>}
          <dd className="mt-2">
            <CopyAddress address={o.address} />
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-brand-500/90">{t("Телефон", "Phone")}</dt>
          <dd className="mt-1"><a href={lineOf(lang).phoneHref} className="text-lg font-bold tabular-nums text-ink hover:text-brand-500"><span dir="ltr">{lineOf(lang).phone}</span></a></dd>
        </div>
        <div>
          <dt className="eyebrow text-brand-500/90">{t("Часы работы", "Opening hours")}</dt>
          {o.hours.map((h) => (
            <dd key={h.en} className="mt-1 flex gap-3 font-bold tabular-nums text-ink">
              <span className="w-[4.5rem] shrink-0 rtl:w-[6.5rem] whitespace-nowrap font-normal text-slate-600">{t(h.ru, h.en)}</span>
              {h.opens.replace(/^0/, "")}–{h.closes.replace(/^0/, "")}
            </dd>
          ))}
          <dd className="mt-1 flex gap-3 text-ink">
            <span className="w-[4.5rem] shrink-0 rtl:w-[6.5rem] whitespace-nowrap text-slate-600">{t("Вс", "Sun")}</span>
            {t("выходной", "closed")}
          </dd>
        </div>
        <div>
          <dt className="eyebrow text-brand-500/90">{t("Как добраться", "Directions")}</dt>
          <dd className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
            <a href={o.map} target="_blank" rel="noopener" className={route}>Google Maps</a>
            <a href={o.yandex} target="_blank" rel="noopener" className={route}>{t("Яндекс Карты", "Yandex Maps")}</a>
          </dd>
          {o.note && <dd className="mt-2 text-[13px] text-slate-600">{t(o.note.ru, o.note.en)}</dd>}
          <dd className="mt-3"><Link href={routes(lang).office(o.id)} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-500 hover:text-sky">{t("Фото, сотрудники и дорога из аэропорта", "Photos, people and the way from the airport")} <span aria-hidden>→</span></Link></dd>
        </div>
      </dl>
      <div className="mt-6 flex gap-2 lg:mt-auto lg:pt-6">
        <a href={lineOf(lang).whatsapp} target="_blank" rel="noopener" className="btn h-12 flex-1 !px-4 !py-0 bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
        <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn h-12 flex-1 !px-4 !py-0 bg-[#229ed9] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />Telegram</a>
      </div>
    </div>
  );
}

const Pin = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" />
  </svg>
);
