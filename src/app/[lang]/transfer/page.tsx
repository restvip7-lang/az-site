import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { setLang, tr } from "@/lib/lang";
import { JsonLd, SITE_URL } from "@/lib/site";
import { Breadcrumbs, Faq } from "@/components/catalog-blocks";
import { Check } from "@/components/ui";
import TransferForm from "@/components/TransferForm";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const title = tr("Трансфер из аэропорта Анталии и Газипаши в Аланию | AZPO", "Transfer from Antalya and Gazipaşa airports to Alanya | AZPO");
  const description = tr(
    "Трансфер AZPO на своих машинах с лицензией на перевозку пассажиров: аэропорты Анталии и Газипаши, Алания, Анталия, Белек, Сиде. Встреча с табличкой, детские кресла, обратный трансфер.",
    "AZPO transfers in our own licensed cars: Antalya and Gazipaşa airports, Alanya, Antalya, Belek, Side. Meet and greet with a name sign, child seats, return trips.",
  );
  return { title: { absolute: title }, description, alternates: alternates(R.transfer), openGraph: { title, description, url: R.transfer } };
}

const faq = () => [
  { q: tr("Что если рейс задержится?", "What if my flight is delayed?"), a: tr("Водитель следит за рейсом по номеру и приезжает к фактическому времени прилёта.", "The driver follows the flight by its number and comes for the actual arrival time.") },
  { q: tr("Как найти водителя в аэропорту?", "How do I find the driver at the airport?"), a: tr("Водитель встречает в зоне прилёта с табличкой с вашим именем. Перед поездкой диспетчер пришлёт его имя, номер машины и телефон.", "The driver meets you in arrivals with a sign with your name. Before the trip, the dispatcher sends the driver's name, car number and phone.") },
  { q: tr("Сколько стоит трансфер?", "How much does a transfer cost?"), a: tr("Цена зависит от маршрута, числа пассажиров и багажа. Диспетчер называет её до поездки, и она не меняется.", "The price depends on the route, passengers and luggage. The dispatcher confirms it before the trip and it does not change.") },
  { q: tr("Можно ли заказать трансфер на просмотр объектов?", "Can I book a car for property viewings?"), a: tr("Да. Покупателям AZPO на ознакомительный тур машина с водителем предоставляется по договорённости с экспертом.", "Yes. For AZPO buyers on a viewing trip, a car with a driver is arranged with the expert.") },
];

export default async function Transfer({ params }: Props) {
  setLang((await params).lang);
  const perks = [
    [tr("Свои машины и лицензия", "Own cars and licence"), tr("Не перепродаём заказ: возят водители AZPO на машинах компании", "We don't resell the order: AZPO drivers in company cars")],
    [tr("Встреча с табличкой", "Meet and greet"), tr("Следим за рейсом и подстраиваемся под задержку", "We follow the flight and adjust to delays")],
    [tr("Детские кресла", "Child seats"), tr("Кресло или бустер по запросу, отметьте в заявке", "Seat or booster on request, tick it in the form")],
    [tr("Цена заранее", "Price agreed in advance"), tr("Диспетчер подтверждает стоимость до поездки", "The dispatcher confirms the price before the trip")],
  ];
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 sm:px-6">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TaxiService", name: tr("Трансфер AZPO", "AZPO transfer"), url: `${SITE_URL}${R.transfer}`, provider: { "@type": "Organization", name: "AZPO Estate", url: SITE_URL }, areaServed: ["Alanya", "Antalya", "Gazipaşa", "Side", "Belek", "Kemer"] }} />
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Трансфер", "Transfer"), href: R.transfer }]} />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
        <div className="relative isolate overflow-hidden rounded-[32px] bg-brand-500 p-6 text-white sm:rounded-[40px] sm:p-10">
          <div aria-hidden className="absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-sky/30 blur-3xl" />
          <h1 className="text-balance text-3xl font-bold leading-tight sm:text-4xl">{tr("Трансфер из аэропорта в Аланию и Анталию", "Airport transfer to Alanya and Antalya")}</h1>
          <p className="mt-3 max-w-md text-pretty text-white/85">{tr("Встретим в аэропортах Анталии и Газипаши и довезём до отеля, квартиры или клиники. Своя служба AZPO с лицензией на перевозку пассажиров.", "We meet you at Antalya and Gazipaşa airports and drive you to your hotel, flat or clinic. AZPO's own service, licensed for passenger transport.")}</p>
          <ul className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
            {perks.map(([h, d]) => (
              <li key={h} className="flex gap-2.5 rounded-[20px] bg-white/10 p-3 ring-1 ring-white/20 sm:gap-3 sm:p-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-brand-500"><Check className="h-4 w-4" /></span>
                <span><span className="block text-[13px] font-bold leading-snug sm:text-base">{h}</span><span className="mt-0.5 hidden text-[13px] text-white/80 sm:block">{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <section aria-label={tr("Заказ трансфера", "Transfer booking")} className="rounded-[32px] bg-white p-5 sm:rounded-[40px] sm:p-8">
          <h2 className="mb-5 text-xl font-bold text-ink sm:text-2xl">{tr("Заказать трансфер", "Book a transfer")}</h2>
          <TransferForm />
        </section>
      </div>

      <section className="pt-14 sm:pt-20">
        <Faq items={faq()} />
      </section>
    </div>
  );
}
