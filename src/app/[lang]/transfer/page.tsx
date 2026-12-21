import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import { JsonLd, SITE_URL } from "@/lib/site";
import { Breadcrumbs, Faq } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import { ArrowDot, Check, SectionHead } from "@/components/ui";
import TransferForm, { RoutePick } from "@/components/TransferForm";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const title = tr("VIP-трансфер из аэропорта Анталии и Газипаши в Аланию | AZPO", "VIP transfer from Antalya and Gazipaşa airports to Alanya | AZPO");
  const description = tr(
    "VIP-трансфер AZPO на минивэнах Mercedes с лицензией на перевозку пассажиров: аэропорты Анталии и Газипаши, Алания, Анталия, Белек, Сиде, Кемер. Встреча с табличкой, детские кресла, обратный трансфер.",
    "AZPO VIP transfers in Mercedes minivans, licensed for passenger transport: Antalya and Gazipaşa airports, Alanya, Antalya, Belek, Side, Kemer. Meet and greet with a name sign, child seats, return trips.",
  );
  return { title: { absolute: title }, description, alternates: alternates(R.transfer), openGraph: { title, description, url: R.transfer, images: ["/img/transfer/vip-minivan-wide.webp"] } };
}

const faq = () => [
  { q: tr("Что если рейс задержится?", "What if my flight is delayed?"), a: tr("Водитель следит за рейсом по номеру и приезжает к фактическому времени прилёта.", "The driver follows the flight by its number and comes for the actual arrival time.") },
  { q: tr("Как найти водителя в аэропорту?", "How do I find the driver at the airport?"), a: tr("Водитель встречает в зоне прилёта с табличкой с вашим именем. Перед поездкой диспетчер пришлёт его имя, номер машины и телефон.", "The driver meets you in arrivals with a sign with your name. Before the trip, the dispatcher sends the driver's name, car number and phone.") },
  { q: tr("Сколько стоит трансфер?", "How much does a transfer cost?"), a: tr("Цена зависит от маршрута, числа пассажиров и багажа. Диспетчер называет её до поездки, и она не меняется.", "The price depends on the route, passengers and luggage. The dispatcher confirms it before the trip and it does not change.") },
  { q: tr("Кто везёт: AZPO или сторонний перевозчик?", "Who drives: AZPO or a third-party carrier?"), a: tr("Водители AZPO на машинах компании. У AZPO своя лицензия на перевозку пассажиров, заказы мы не перепродаём.", "AZPO drivers in company cars. AZPO holds its own passenger transport licence, and we don't resell orders.") },
  { q: tr("Есть ли детские кресла?", "Do you have child seats?"), a: tr("Да. Отметьте «Нужно детское кресло» в заявке или напишите возраст ребёнка в комментарии: поставим кресло или бустер.", "Yes. Tick “Child seat needed” in the form or write the child's age in the comment, and we will fit a seat or a booster.") },
  { q: tr("Можно ли сразу заказать обратную дорогу в аэропорт?", "Can I book the return trip to the airport too?"), a: tr("Да. Отметьте «Нужен обратный трансфер» и укажите дату и время, или напишите диспетчеру позже в WhatsApp или Telegram.", "Yes. Tick “Return transfer needed” and give the date and time, or message the dispatcher later on WhatsApp or Telegram.") },
  { q: tr("Возите ли вы не только из аэропорта?", "Do you drive only from the airport?"), a: tr("Нет. Кроме аэропортов Анталии и Газипаши, возим между Аланией, Анталией, Сиде, Белеком и Кемером и в клиники AZPO Health.", "No. Besides Antalya and Gazipaşa airports, we drive between Alanya, Antalya, Side, Belek and Kemer, and to AZPO Health clinics.") },
  { q: tr("Можно ли заказать машину на просмотр объектов?", "Can I book a car for property viewings?"), a: tr("Да. Покупателям AZPO на ознакомительный тур машина с водителем предоставляется по договорённости с экспертом.", "Yes. For AZPO buyers on a viewing trip, a car with a driver is arranged with the expert.") },
];

// Place numbers are the options of the form (TransferForm PLACES). Distances and times are approximate, by road, without traffic.
const routes = () => [
  { from: 0, to: 2, a: tr("Аэропорт Анталии", "Antalya Airport"), b: tr("Алания", "Alanya"), km: "≈ 125", time: tr("≈ 2 ч", "≈ 2 h") },
  { from: 1, to: 2, a: tr("Аэропорт Газипаша", "Gazipaşa Airport"), b: tr("Алания", "Alanya"), km: "≈ 40", time: tr("≈ 40 мин", "≈ 40 min") },
  { from: 0, to: 3, a: tr("Аэропорт Анталии", "Antalya Airport"), b: tr("Анталия: Лара, центр, Коньяалты", "Antalya: Lara, centre, Konyaaltı"), km: "15–25", time: tr("20–40 мин", "20–40 min") },
  { from: 0, to: 5, a: tr("Аэропорт Анталии", "Antalya Airport"), b: tr("Белек", "Belek"), km: "≈ 35", time: tr("≈ 35 мин", "≈ 35 min") },
  { from: 0, to: 4, a: tr("Аэропорт Анталии", "Antalya Airport"), b: tr("Сиде / Манавгат", "Side / Manavgat"), km: "≈ 70", time: tr("≈ 1 ч", "≈ 1 h") },
  { from: 0, to: 6, a: tr("Аэропорт Анталии", "Antalya Airport"), b: tr("Кемер", "Kemer"), km: "≈ 55", time: tr("≈ 1 ч", "≈ 1 h") },
];

const Icon = ({ d, className = "" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={d} /></svg>
);
const PLANE = "M10.2 21.5 12 15l-4.5-.6L6 16H4l1.2-3.2L4 9.6h2l1.5 1.6L12 10.5 10.2 4h2.2l4 6.5 3.8-.3a1.8 1.8 0 0 1 0 3.6l-3.8-.3-4 8z";
const SIGN = "M4 5h16v9H4zM8 14v5m8-5v5M7.5 9.5h9";
const SEAT = "M8 3h5a2 2 0 0 1 2 2v7h3a2 2 0 0 1 2 2v4H9a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM9 21h9";
const SHIELD = "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3zm-3 9 2 2 4-4";
const TAG = "M3.5 12.5 12 4h7a1 1 0 0 1 1 1v7l-8.5 8.5a1.4 1.4 0 0 1-2 0l-6-6a1.4 1.4 0 0 1 0-2zM16 8.5h.01";
const CLOCK = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0-13v4.5l3 2";

function Perk({ icon, h, children }: { icon: string; h: string; children: ReactNode }) {
  return (
    <li className="reveal rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8 sm:p-7">
      <span className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-brand-500 text-white"><Icon d={icon} /></span>
      <h3 className="mt-5 text-lg font-bold leading-snug text-ink">{h}</h3>
      <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/70">{children}</p>
    </li>
  );
}

export default async function Transfer({ params }: Props) {
  setLang((await params).lang);
  const en = isEn();
  const steps = [
    [tr("Заявка", "Request"), tr("Маршрут, дата, рейс и пассажиры: в форме ниже или в мессенджере.", "Route, date, flight and passengers: in the form below or in a messenger.")],
    [tr("Подтверждение", "Confirmation"), tr("Диспетчер называет цену и присылает имя водителя, номер машины и телефон.", "The dispatcher confirms the price and sends the driver's name, car number and phone.")],
    [tr("Встреча", "Meeting"), tr("Водитель ждёт в зоне прилёта с табличкой и следит за задержкой рейса.", "The driver waits in arrivals with a name sign and follows flight delays.")],
    [tr("До двери", "To the door"), tr("Довозим до отеля, квартиры, офиса AZPO или клиники.", "We drive you to your hotel, flat, the AZPO office or a clinic.")],
  ];
  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TaxiService", name: tr("VIP-трансфер AZPO", "AZPO VIP transfer"), url: `${SITE_URL}${R.transfer}`, image: `${SITE_URL}/img/transfer/vip-minivan-wide.webp`, provider: { "@type": "Organization", name: "AZPO Estate", url: SITE_URL }, areaServed: ["Alanya", "Antalya", "Gazipaşa", "Side", "Belek", "Kemer"] }} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Услуги", "Services"), href: R.services }, { name: tr("Трансфер", "Transfer"), href: R.transfer }]} />
      </div>

      {/* ───────────── Hero ───────────── */}
      <section className="px-2 sm:px-4">
        <div className="mx-auto grid max-w-[1600px] gap-2 lg:grid-cols-[1.08fr_1fr]">
          <div className="relative isolate flex flex-col justify-between overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-10 lg:min-h-[660px] lg:p-14">
            <div aria-hidden className="absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
            <div aria-hidden className="absolute -bottom-32 right-0 -z-10 h-80 w-80 rounded-full bg-sky/25 blur-3xl" />
            <div>
              <p className="eyebrow text-sky">AZPO Transfer · VIP</p>
              <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
                {en ? <>VIP airport transfer <span className="text-sky">to Alanya and Antalya</span></> : <>VIP-трансфер из аэропорта <span className="text-sky">в Аланию и Анталию</span></>}
              </h1>
              <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-white/85 sm:text-xl">
                {tr("Встретим в аэропортах Анталии и Газипаши на минивэне Mercedes и довезём до отеля, квартиры или клиники. Своя служба AZPO с лицензией на перевозку пассажиров.", "We meet you at Antalya and Gazipaşa airports in a Mercedes minivan and drive you to your hotel, flat or clinic. AZPO's own service, licensed for passenger transport.")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#book" className="btn group bg-white text-brand-700 shadow-[0_14px_30px_-14px_rgb(0_0_0/0.6)] hover:bg-brand-50">
                  {tr("Заказать трансфер", "Book a transfer")}
                  <ArrowDot className="transition-transform group-hover:translate-x-0.5" />
                </a>
                <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="btn text-white ring-1 ring-white/35 hover:bg-white/10">
                  <MessengerIcon name="whatsapp" size={18} />WhatsApp
                </a>
              </div>
            </div>
            <dl className="mt-10 grid grid-cols-3 gap-3 border-t border-white/15 pt-6 sm:gap-6">
              {[
                ["AYT · GZP", tr("встречаем в двух аэропортах", "two airports")],
                ["Mercedes", tr("минивэны VIP-класса", "VIP-class minivans")],
                [tr("Лицензия", "Licence"), tr("на перевозку пассажиров", "for passenger transport")],
              ].map(([v, l]) => (
                <div key={v}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="text-xl font-bold tracking-tight sm:text-3xl">{v}</dd>
                  <dd className="mt-1 text-[13px] leading-snug text-white/70 sm:text-sm">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="relative min-h-[440px] overflow-hidden rounded-[32px] bg-brand-900 sm:min-h-[560px] sm:rounded-[40px]">
            <Image src="/img/transfer/vip-minivan.webp" alt={tr("Водитель встречает пассажиров у чёрного минивэна Mercedes в аэропорту", "A driver meets passengers at a black Mercedes minivan at the airport")} fill priority sizes="(max-width: 1024px) 100vw, 780px" className="object-cover object-[50%_62%]" />
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-[22px] bg-white/92 p-3 pr-5 shadow-[0_16px_40px_-20px_rgb(0_0_0/0.6)] backdrop-blur sm:inset-x-auto sm:bottom-6 sm:left-6 sm:p-4 sm:pr-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-500 text-white"><Icon d={SIGN} /></span>
              <span>
                <span className="block font-bold leading-tight text-ink">{tr("Встреча с табличкой", "Meet and greet")}</span>
                <span className="block text-sm text-ink/65">{tr("в зоне прилёта, с вашим именем", "in arrivals, with your name")}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* ───────────── Why ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={en ? <>Why AZPO <span className="slant">transfer</span></> : <>Почему трансфер <span className="slant">AZPO</span></>} sub={tr("Своя служба агентства: те же люди, что помогают вам с покупкой, встречают вас в аэропорту.", "The agency's own service: the same team that helps you buy meets you at the airport.")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            <Perk icon={SHIELD} h={tr("Свои машины и лицензия", "Own cars and licence")}>{tr("Не перепродаём заказ: возят водители AZPO на машинах компании.", "We don't resell the order: AZPO drivers in company cars.")}</Perk>
            <Perk icon={PLANE} h={tr("Следим за рейсом", "We track your flight")}>{tr("Задержка рейса не страшна: водитель приедет к фактическому прилёту.", "A delayed flight is fine: the driver comes for the actual arrival.")}</Perk>
            <Perk icon={SEAT} h={tr("Детские кресла", "Child seats")}>{tr("Кресло или бустер по запросу, отметьте в заявке.", "A seat or booster on request, tick it in the form.")}</Perk>
            <Perk icon={TAG} h={tr("Цена заранее", "Price agreed in advance")}>{tr("Диспетчер называет стоимость до поездки, и она не меняется.", "The dispatcher confirms the price before the trip, and it doesn't change.")}</Perk>
          </ul>
        </section>

        {/* ───────────── Fleet ───────────── */}
        <section className="pt-16 sm:pt-24">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <div className="grid grid-cols-5 grid-rows-[repeat(2,150px)] gap-2 sm:grid-rows-[repeat(2,210px)] sm:gap-3">
              <div className="relative col-span-3 row-span-2 overflow-hidden rounded-[28px]">
                <Image src="/img/about/branch/antalya/antalya-2.webp" alt={tr("Минивэн Mercedes компании AZPO", "AZPO's Mercedes minivan")} fill sizes="(max-width: 1024px) 60vw, 420px" className="object-cover object-[45%_50%]" />
              </div>
              <div className="relative col-span-2 overflow-hidden rounded-[22px]">
                <Image src="/img/about/branch/antalya/antalya-3.webp" alt={tr("Минивэн AZPO у офиса в Анталии", "AZPO minivan at the Antalya office")} fill sizes="(max-width: 1024px) 40vw, 280px" className="object-cover object-right" />
              </div>
              <div className="relative col-span-2 overflow-hidden rounded-[22px]">
                <Image src="/img/about/branch/alanya/13.webp" alt={tr("Машина AZPO Group", "AZPO Group car")} fill sizes="(max-width: 1024px) 40vw, 280px" className="object-cover" />
              </div>
            </div>
            <div>
              <p className="eyebrow text-brand-500/70">{tr("Автопарк AZPO", "AZPO fleet")}</p>
              <h2 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.6rem]">{en ? <>Our own cars and <span className="slant">drivers</span></> : <>Свои машины и <span className="slant">водители</span></>}</h2>
              <p className="mt-4 text-pretty text-lg leading-relaxed text-ink/75">{tr("Чёрные минивэны Mercedes с просторным салоном для пассажиров и багажа. Это машины компании, которые стоят у наших офисов в Алании и Анталии.", "Black Mercedes minivans with a roomy cabin for passengers and luggage. These are company cars, parked at our offices in Alanya and Antalya.")}</p>
              <ul className="mt-6 grid gap-3">
                {[
                  tr("Лицензия на перевозку пассажиров", "Passenger transport licence"),
                  tr("Водители компании, а не сторонние таксисты", "Company drivers, not third-party taxis"),
                  tr("Трансферы для клиентов на просмотры объектов и в клиники AZPO Health", "Rides for clients to viewings and to AZPO Health clinics"),
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3 font-bold text-ink">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky/20 text-brand-500"><Check className="h-3.5 w-3.5" /></span>{t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ───────────── Routes ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={en ? <>Popular <span className="slant">routes</span></> : <>Популярные <span className="slant">маршруты</span></>} sub={tr("Время в пути примерное, без пробок. Стоимость диспетчер называет до поездки.", "Travel times are approximate, without traffic. The dispatcher confirms the price before the trip.")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {routes().map((r) => (
              <li key={`${r.from}-${r.to}`} className="reveal group flex flex-col rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8 transition-shadow duration-200 hover:shadow-[0_18px_40px_-26px_rgb(22_52_87/0.55)]">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-500"><Icon d={PLANE} className="h-[18px] w-[18px]" />{r.a}</div>
                <p className="mt-2 text-xl font-bold leading-snug text-ink">→ {r.b}</p>
                <div className="mt-5 flex items-end gap-6 border-t border-line pt-4">
                  <div><p className="text-2xl font-bold tabular-nums tracking-tight text-ink">{r.km}<span className="ml-1 text-base font-bold text-ink/60">{tr("км", "km")}</span></p></div>
                  <div className="flex items-center gap-1.5 pb-1 text-sm font-bold text-ink/65"><Icon d={CLOCK} className="h-4 w-4" />{r.time}</div>
                </div>
                <RoutePick from={r.from} to={r.to} label={tr("Выбрать маршрут", "Choose this route")} className="btn mt-5 w-full text-brand-500 ring-1 ring-brand-500/25 hover:bg-brand-500 hover:text-white" />
              </li>
            ))}
          </ul>
        </section>

        {/* ───────────── Steps ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={en ? <>How the <span className="slant">trip</span> goes</> : <>Как проходит <span className="slant">поездка</span></>} />
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            {steps.map(([h, d], i) => (
              <li key={h} className="reveal relative rounded-[28px] bg-white p-6 ring-1 ring-brand-500/8">
                <span className="text-5xl font-bold tabular-nums leading-none tracking-tight text-sky">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold text-ink">{h}</h3>
                <p className="mt-2 text-pretty text-[15px] leading-relaxed text-ink/70">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ───────────── Booking ───────────── */}
        <section id="book" className="scroll-mt-28 pt-16 sm:pt-24">
          <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr] lg:items-start">
            <div className="rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-9">
              <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr("Заказать трансфер", "Book a transfer")}</h2>
              <p className="mb-6 mt-2 text-ink/65">{tr("Диспетчер подтвердит машину и цену в выбранном мессенджере.", "The dispatcher will confirm the car and the price in the messenger you choose.")}</p>
              <TransferForm />
            </div>
            <aside className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:rounded-[40px] sm:p-8 lg:sticky lg:top-28">
              <div aria-hidden className="absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
              <p className="text-xl font-bold">{tr("Удобнее написать?", "Prefer to message?")}</p>
              <p className="mt-2 text-pretty text-white/80">{tr("Пришлите маршрут, дату и номер рейса в мессенджер. Диспетчер ответит и подтвердит поездку.", "Send the route, date and flight number in a messenger. The dispatcher will reply and confirm the trip.")}</p>
              <div className="mt-6 grid gap-2.5">
                <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />Telegram</a>
                <a href={CONTACTS.phoneHref} className="btn justify-start bg-white/10 tabular-nums text-white ring-1 ring-white/25 hover:bg-white/15"><MessengerIcon name="phone" size={18} />{CONTACTS.phone}</a>
              </div>
            </aside>
          </div>
        </section>

        <Faq items={faq()} />
      </div>
    </div>
  );
}
