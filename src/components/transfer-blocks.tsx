// The transfer page: where the airports are and what each ride costs, drawn as the coast; the price table; how a booking is confirmed.
import type { ReactNode } from "react";
import { comma, curLang, tr } from "@/lib/lang";
import { ALANYA, AYT, GZP, PLACES, routePrice } from "@/lib/transfer-booking";
import { PersonArt } from "./art";
import Price from "./Price";
import { RoutePick } from "./TransferForm";
import { Check } from "./ui";

const name = (i: number) => tr(PLACES[i].ru, PLACES[i].en);

/** Distances and times are approximate, by road, without traffic. */
export const transferRoutes = () => [
  { from: AYT, to: ALANYA, km: "125", time: tr("2 часа", "2 hours") },
  { from: GZP, to: ALANYA, km: "40", time: tr("40 минут", "40 minutes") },
  { from: AYT, to: 3, km: "15–25", time: tr("20–40 минут", "20–40 minutes") },
  { from: AYT, to: 5, km: "35", time: tr("35 минут", "35 minutes") },
  { from: AYT, to: 6, km: "55", time: tr("1 час", "1 hour") },
  { from: AYT, to: 4, km: "70", time: tr("1 час", "1 hour") },
];

const PLANE = "M10.2 21.5 12 15l-4.5-.6L6 16H4l1.2-3.2L4 9.6h2l1.5 1.6L12 10.5 10.2 4h2.2l4 6.5 3.8-.3a1.8 1.8 0 0 1 0 3.6l-3.8-.3-4 8z";

/** The coast from Kemer to Gazipaşa on one scale, with the two rides to Alanya over it. */
export function CoastLine() {
  // Kilometres from Kemer along the coast road; 7% is left free at each side.
  const at = (km: number) => 7 + (km / 220) * 86;
  const [ayt, alanya, gzp] = [at(55), at(180), at(220)];
  const towns: { km: number; n: string; airport?: string; main?: boolean }[] = [
    { km: 0, n: tr("Кемер", "Kemer") },
    { km: 55, n: tr("Анталия", "Antalya"), airport: "AYT" },
    { km: 90, n: tr("Белек", "Belek") },
    { km: 125, n: tr("Сиде", "Side") },
    { km: 180, n: tr("Алания", "Alanya"), main: true },
    { km: 220, n: tr("Газипаша", "Gazipaşa"), airport: "GZP" },
  ];
  const Ride = ({ x, w, h, price, time }: { x: number; w: number; h: string; price: number; time: string }) => (
    <div className={`absolute bottom-0 ${h}`} style={{ left: `${x}%`, width: `${w}%` }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M0 100C8 -30 92 -30 100 100" fill="none" stroke="var(--color-brand-500)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <p className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/3 whitespace-nowrap rounded-[16px] bg-brand-500 px-3 py-1.5 text-center text-white sm:rounded-[20px] sm:px-5 sm:py-2.5">
        <span className="block text-lg font-bold leading-none tabular-nums sm:text-3xl"><Price value={price} currency="EUR" /></span>
        <span className="mt-1 block text-[11px] leading-none text-white/85 sm:text-sm">{time}</span>
      </p>
    </div>
  );
  return (
    <figure dir="ltr" className="reveal overflow-hidden rounded-[28px] bg-white ring-1 ring-brand-500/8 sm:rounded-[40px]">
      <div className="relative h-[190px] sm:h-[270px]">
        <Ride x={ayt} w={alanya - ayt} h="h-[128px] sm:h-[190px]" price={routePrice(AYT, ALANYA)!} time={tr("2 часа", "2 hours")} />
        <Ride x={alanya} w={gzp - alanya} h="h-[70px] sm:h-[110px]" price={routePrice(GZP, ALANYA)!} time={tr("40 мин", "40 min")} />
      </div>
      <div className="relative h-[92px] bg-gradient-to-b from-[#c9ebf8] to-[#8fd6f0] sm:h-[120px]">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 -translate-y-1/2 bg-brand-200" />
        <ul>
          {towns.map((p) => {
            const big = p.main || p.airport;
            return (
              <li key={p.n} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${at(p.km)}%` }}>
                {p.airport ? (
                  <span className="-mt-3.5 flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white ring-4 ring-white sm:-mt-5 sm:h-10 sm:w-10"><svg viewBox="0 0 24 24" className="h-4 w-4 fill-current sm:h-5 sm:w-5" aria-hidden><path d={PLANE} /></svg></span>
                ) : (
                  <span className={`rounded-full ring-white ${p.main ? "-mt-3 h-6 w-6 bg-sky ring-4 sm:-mt-4 sm:h-8 sm:w-8" : "-mt-1.5 h-3 w-3 bg-brand-500 ring-2 sm:-mt-2 sm:h-4 sm:w-4"}`} />
                )}
                <span className={`mt-1.5 leading-tight text-ink ${big ? "text-[13px] font-bold sm:text-lg" : "text-[11px] sm:text-[15px]"} ${p.main ? "max-sm:-translate-x-3.5" : p.airport === "GZP" ? "max-sm:-translate-x-2" : ""}`}>{p.n}</span>
                {p.airport && <span className={`text-[11px] font-bold tracking-[0.1em] text-brand-600 sm:text-sm ${p.airport === "GZP" ? "max-sm:-translate-x-2" : ""}`}>{p.airport}</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </figure>
  );
}

/** All routes with distance, time and price; a tap puts the route into the form. */
export function TransferPrices() {
  return (
    <div className="mt-3 overflow-hidden rounded-[28px] bg-white ring-1 ring-brand-500/8 sm:mt-4 sm:rounded-[40px]">
      <table className="w-full text-start">
        <thead className="sr-only">
          <tr><th>{tr("Маршрут", "Route")}</th><th>{tr("Цена за машину", "Price for the car")}</th><th>{tr("Бронь", "Booking")}</th></tr>
        </thead>
        <tbody>
          {transferRoutes().map((r) => {
            const price = routePrice(r.from, r.to);
            return (
              <tr key={`${r.from}-${r.to}`} className="border-b border-line last:border-0">
                <th scope="row" className="py-4 ps-5 pe-2 font-normal sm:py-5 sm:ps-9">
                  <span className="block text-pretty leading-snug text-ink sm:text-lg sm:font-bold"><span className="max-sm:block max-sm:text-[13px]">{name(r.from)} </span><span className="max-sm:text-[17px] max-sm:font-bold">{curLang() === "fa" ? "←" : "→"} {name(r.to)}</span></span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink/70 sm:text-[15px]">{r.km} {tr("км", "km")}{comma(curLang())}{r.time}</span>
                </th>
                <td className="px-2 text-end">
                  {price
                    ? <span className="whitespace-nowrap text-xl font-bold tabular-nums tracking-tight text-ink sm:text-3xl"><Price value={price} currency="EUR" /></span>
                    : <span className="block text-[13px] leading-snug text-ink/70 sm:text-[15px]">{tr("цену назовёт менеджер", "the manager names the price")}</span>}
                </td>
                <td className="w-px py-3 ps-2 pe-4 text-end sm:pe-9">
                  <RoutePick from={r.from} to={r.to} label={tr("Выбрать", "Choose")} className="btn h-11 px-4 text-sm text-brand-500 ring-1 ring-brand-500/25 hover:bg-brand-500 hover:text-white sm:px-6" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Step({ n, h, d, children }: { n: number; h: string; d: string; children: ReactNode }) {
  return (
    <li className="reveal flex flex-col rounded-[28px] bg-white p-3 ring-1 ring-brand-500/8 sm:rounded-[32px] sm:p-4">
      <div aria-hidden className="flex h-[216px] items-center justify-center overflow-hidden rounded-[20px] bg-sand p-4 sm:rounded-[24px]">{children}</div>
      <div className="p-3 pt-5 sm:p-4 sm:pt-6">
        <h3 className="text-xl font-bold leading-tight text-ink">{n}. {h}</h3>
        <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/75">{d}</p>
      </div>
    </li>
  );
}

/** From the form to the driver, in three pictures. */
export function BookingSteps() {
  const client = tr("Анна", "Anna");
  return (
    <ol className="grid gap-3 sm:gap-4 lg:grid-cols-3">
      <Step n={1} h={tr("Вы бронируете", "You book")} d={tr("Выбираете аэропорт, дату и время, оставляете телефон. Платить на сайте не нужно.", "Choose the airport, date and time, and leave your phone number. There is nothing to pay on the site.")}>
        <div className="w-full max-w-[250px] rounded-[20px] bg-white p-4 shadow-[0_18px_36px_-22px_rgb(22_52_87/0.6)]">
          <p className="flex items-center justify-between text-xl font-bold text-ink"><span>AYT</span><svg viewBox="0 0 60 10" className="mx-3 h-2.5 flex-1 text-brand-200" preserveAspectRatio="none"><path d="M0 5h60" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /></svg><span>{tr("Алания", "Alanya")}</span></p>
          <p className="mt-1 text-sm text-ink/70">{tr("15 июня, 14:30", "15 June, 14:30")}</p>
          <p className="mt-4 rounded-full bg-brand-500 py-2.5 text-center text-sm font-bold text-white">{tr("Забронировать", "Book")}</p>
        </div>
      </Step>
      <Step n={2} h={tr("Менеджер подтверждает", "The manager confirms")} d={tr("Отвечает в WhatsApp, Telegram или по телефону: цена, имя водителя и номер машины.", "They answer on WhatsApp, Telegram or by phone with the price, the driver's name and the car number.")}>
        <div className="w-full max-w-[262px]">
          <div className="rounded-[20px] rounded-es-[4px] bg-[#d9fdd3] p-4 text-[15px] leading-snug text-ink shadow-[0_18px_36px_-22px_rgb(22_52_87/0.6)]">
            <p className="font-bold">{tr(`${client}, бронь подтверждена`, `${client}, your booking is confirmed`, { fa: `${client}، رزرو شما تأیید شد`, de: `${client}, Ihre Buchung ist bestätigt` })}</p>
            <ul className="mt-2 grid gap-1.5">
              {[tr("Цена поездки", "Price of the trip"), tr("Имя и телефон водителя", "Driver's name and phone"), tr("Номер машины", "Car number")].map((x) => (
                <li key={x} className="flex items-center gap-2"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-permit text-white"><Check className="h-3 w-3" /></span>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </Step>
      <Step n={3} h={tr("Водитель встречает", "The driver meets you")} d={tr("Стоит в зоне прилёта с табличкой и следит за рейсом. Если самолёт задержится, он дождётся.", "They stand in arrivals with a name sign and follow the flight. If the plane is late, they wait.")}>
        <div className="flex flex-col items-center">
          <PersonArt className="h-32 w-32" />
          <p className="relative -mt-7 min-w-[150px] rounded-[12px] border-4 border-brand-700 bg-white px-5 py-2.5 text-center text-2xl font-bold tracking-wide text-ink">{client}</p>
        </div>
      </Step>
    </ol>
  );
}
