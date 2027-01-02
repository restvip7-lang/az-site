// Where to turn in Türkiye: the two offices and the consulate of Kazakhstan, each with its place on the map and every way to get in touch.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { CONTACTS, RATINGS } from "@/lib/contacts";
import { CONSULATE } from "@/lib/kazakhstan";
import { tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import CopyAddress from "./CopyAddress";
import { MessengerIcon } from "./icons";

type Brand = Parameters<typeof MessengerIcon>[0]["name"];
type Row = { icon: keyof typeof LINE; v: ReactNode; d: ReactNode; alert?: boolean };
type Act = { icon: Brand | keyof typeof LINE; t: string; href: string; tone: string };
type Social = { icon: Brand; t: string; href: string };

const LINE = {
  pin: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5V12l3 2",
  call: "M5 4h3.5l1.8 4.4-2.2 1.5a11.5 11.5 0 0 0 6 6l1.5-2.2L20 15.5V19a1.6 1.6 0 0 1-1.7 1.6A15.6 15.6 0 0 1 3.4 5.7 1.6 1.6 0 0 1 5 4z",
  parking: "M5 3.5h14A1.5 1.5 0 0 1 20.5 5v14a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5zM9.5 17V7h3.2a3.1 3.1 0 0 1 0 6.2H9.5",
  sos: "M12 3.5 2.8 19.5h18.4zM12 10v4.2M12 17h.01",
  route: "m12 2.8 9.2 9.2-9.2 9.2L2.8 12zM9 14.5v-2A1.5 1.5 0 0 1 10.5 11H15M13 8.8l2.2 2.2-2.2 2.2",
} as const;

const Line = ({ name, size = 20 }: { name: keyof typeof LINE; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={LINE[name]} /></svg>
);

export const tel = (n: string) => `tel:${n.replace(/\s/g, "")}`;
const google = (kind: "search" | "dir", [name, id]: readonly [string, string]) =>
  kind === "dir"
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(name)}&destination_place_id=${id}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&query_place_id=${id}`;
export const out = { target: "_blank", rel: "noopener" } as const;
const ext = (href: string) => (href.startsWith("http") ? out : {});
export const TONE = { call: "bg-brand-500 text-white", whatsapp: "bg-[#25d366] text-white", telegram: "bg-[#229ed9] text-white", sos: "bg-alert text-white", route: "bg-kz-gold text-ink" };

export function Card({ title, href, map, picture, badge, rows, address, acts, socials = [], socialsTitle, ours = true }: {
  title: string; href?: string; map: string; picture: ReactNode; badge?: ReactNode; rows: Row[]; address: string; acts: Act[]; socials?: Social[]; socialsTitle?: string; ours?: boolean;
}) {
  return (
    <li data-no-goal={ours ? undefined : ""} className="reveal flex flex-col overflow-hidden md:max-lg:last:col-span-2 md:max-lg:last:flex-row rounded-[28px] bg-white ring-1 ring-brand-500/8">
      <div className={`relative ${ours ? "" : "md:max-lg:w-1/2"}`}>
        <a href={map} {...out} aria-label={`${title} ${tr("на Google Картах", "on Google Maps", { de: "auf Google Maps" })}`} className={`group relative block aspect-[64/35] overflow-hidden bg-brand-100 ${ours ? "" : "md:max-lg:aspect-auto md:max-lg:h-full"}`}>
          {picture}
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-[13px] font-bold leading-none text-brand-500 shadow-md transition-colors group-hover:bg-brand-500 group-hover:text-white"><Line name="pin" size={16} />{tr("На карте", "On the map", { de: "Auf der Karte" })}</span>
        </a>
        {badge}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3 className="text-pretty text-xl font-bold leading-snug tracking-tight text-ink">{href ? <Link href={href} className="transition-colors hover:text-brand-500">{title}</Link> : title}</h3>
        <ul className="mt-4 space-y-3.5">
          {rows.map((r, i) => (
            <li key={i} className="flex gap-3">
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${r.alert ? "bg-alert/8 text-alert" : "bg-sand text-brand-500"}`}><Line name={r.icon} /></span>
              <div className="min-w-0 text-[15px] leading-snug">
                <p className="text-pretty font-bold text-ink">{r.v}</p>
                <p className="mt-0.5 text-pretty text-sm text-ink/70">{r.d}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4"><CopyAddress address={address} /></div>
        <ul className="mt-auto grid grid-cols-4 gap-1 pt-6">
          {acts.map((a) => (
            <li key={a.t}>
              <a href={a.href} {...ext(a.href)} className="group flex flex-col items-center gap-2 text-center text-[13px] font-bold leading-tight text-ink">
                <span className={`flex h-[52px] w-[52px] items-center justify-center rounded-full transition-transform duration-200 ease-out group-hover:scale-105 group-active:scale-95 ${a.tone}`}>{a.icon in LINE ? <Line name={a.icon as keyof typeof LINE} size={24} /> : <MessengerIcon name={a.icon as Brand} size={24} />}</span>
                {a.t}
              </a>
            </li>
          ))}
        </ul>
        {socials.length > 0 && <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
          <span className="text-sm text-ink/70">{socialsTitle}</span>
          <ul className="flex gap-1.5">
            {socials.map((s) => (
              <li key={s.t}><a href={s.href} {...ext(s.href)} aria-label={`${s.t}: ${title}`} title={s.t} className="flex h-11 w-11 items-center justify-center rounded-full bg-sand text-brand-500 transition-colors hover:bg-brand-500 hover:text-white"><MessengerIcon name={s.icon} size={19} /></a></li>
            ))}
          </ul>
        </div>}
      </div>
    </li>
  );
}

const WA = `${CONTACTS.whatsapp}?text=${encodeURIComponent("Здравствуйте! Пишу со страницы для граждан Казахстана.")}`;
/** «Фенер, 650 метров от TerraCity» without the street, which is in the address above. */
const near = (hint: string) => hint.slice(hint.indexOf(", ") + 2).replace(/^./, (c) => c.toUpperCase());
export const phone = (n: string) => <a href={tel(n)} className="whitespace-nowrap tabular-nums transition-colors hover:text-brand-500">{n}</a>;

export default function KzHelp() {
  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {CONTACTS.offices.map((o) => {
        const g = RATINGS.find((r) => r.src === "Google" && r.city === o.city);
        const place = ["AZPO GROUP", g ? new URL(g.url).searchParams.get("query_place_id") ?? "" : ""] as const;
        return (
          <Card
            key={o.id}
            title={`Офис AZPO в ${o.cityIn}`}
            href={R.office(o.id)}
            map={o.map}
            picture={<Image src={o.photo} alt={`Офис AZPO в ${o.cityIn}, вход`} fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />}
            badge={g && <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-[13px] font-bold leading-none text-white backdrop-blur-sm"><span className="text-kz-gold">★</span> {g.value.toFixed(1).replace(".", ",")} на Google Картах</span>}
            rows={[
              { icon: "pin", v: o.addressRu, d: near(o.hint.ru) },
              { icon: "clock", v: o.hours.map((h) => `${h.ru}\u00a0${h.opens.replace(/^0/, "")}–${h.closes.replace(/^0/, "")}`).join(", "), d: "Воскресенье выходной" },
              { icon: "call", v: phone(CONTACTS.phone), d: "Звонок, WhatsApp и Telegram" },
              { icon: "parking", v: "Гостевая парковка", d: "У входа в офис" },
            ]}
            address={o.address}
            acts={[
              { icon: "call", t: "Позвонить", href: CONTACTS.phoneHref, tone: TONE.call },
              { icon: "whatsapp", t: "WhatsApp", href: WA, tone: TONE.whatsapp },
              { icon: "telegram", t: "Telegram", href: CONTACTS.telegram, tone: TONE.telegram },
              { icon: "route", t: "Маршрут", href: place[1] ? google("dir", place) : o.map, tone: TONE.route },
            ]}
            socialsTitle="Соцсети и почта"
            socials={[
              { icon: "instagram", t: "Instagram", href: CONTACTS.instagram },
              { icon: "youtube", t: "YouTube", href: CONTACTS.youtube },
              { icon: "mail", t: "Почта", href: `mailto:${CONTACTS.email}` },
            ]}
          />
        );
      })}
      <Card
        ours={false}
        title={CONSULATE.name}
        map={google("search", CONSULATE.place)}
        picture={<ConsulateMap />}
        badge={<a href="https://www.openstreetmap.org/copyright" {...out} className="absolute bottom-1.5 left-2.5 text-[10px] text-ink/60">© OpenStreetMap</a>}
        rows={[
          { icon: "pin", v: CONSULATE.address, d: "Рядом с парком Дюден" },
          { icon: "clock", v: CONSULATE.hours, d: "Для граждан в Анталии, Алании и Мерсине" },
          { icon: "call", v: phone(CONSULATE.phone), d: "Приёмная" },
          { icon: "sos", alert: true, v: phone(CONSULATE.emergency), d: <>Экстренно, круглосуточно. Если звонок не проходит, <a href={`https://wa.me/${CONSULATE.emergency.replace(/\D/g, "")}`} {...out} className="font-bold text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">напишите в WhatsApp</a></> },
        ]}
        address={CONSULATE.addressTr}
        acts={[
          { icon: "call", t: "Позвонить", href: tel(CONSULATE.phone), tone: TONE.call },
          { icon: "sos", t: "Экстренно", href: tel(CONSULATE.emergency), tone: TONE.sos },
          { icon: "telegram", t: "Telegram", href: CONSULATE.telegram, tone: TONE.telegram },
          { icon: "route", t: "Маршрут", href: google("dir", CONSULATE.place), tone: TONE.route },
        ]}
        socialsTitle="Соцсети и почта"
        socials={[
          { icon: "instagram", t: "Instagram", href: CONSULATE.instagram },
          { icon: "facebook", t: "Facebook", href: CONSULATE.facebook },
          { icon: "x", t: "X", href: CONSULATE.x },
          { icon: "mail", t: "Почта", href: `mailto:${CONSULATE.email}` },
        ]}
      />
    </ul>
  );
}

/** The streets around the consulate, drawn from OpenStreetMap, 1.7 km from side to side. */
function ConsulateMap() {
  const label = "absolute text-[11px] font-bold leading-none md:max-xl:hidden";
  return (
    <>
      <Image src="/img/consulate-map.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover" />
      <span className={`${label} left-[53%] top-[90%] -translate-x-1/2 whitespace-nowrap text-[#1d6f9a]`}>Средиземное море</span>
      <span className={`${label} left-[56.5%] top-[56%] -translate-x-1/2 text-center text-[#2f7a3a]`}>парк<br />Дюден</span>
      <span className="absolute left-[49.9%] top-[37.6%] -translate-x-1/2 -translate-y-full">
        <svg width="38" height="48" viewBox="0 0 44 56" aria-hidden className="drop-shadow-md"><path d="M22 54S4 35 4 21a18 18 0 0 1 36 0c0 14-18 33-18 33z" fill="var(--color-kz-deep)" stroke="#fff" strokeWidth="3" /><circle cx="22" cy="21" r="7" fill="var(--color-kz-gold)" /></svg>
      </span>
    </>
  );
}
