import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { curLang, setLang, tr } from "@/lib/lang";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { Breadcrumbs, Faq } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import { Check, SectionHead, mark } from "@/components/ui";
import TransferForm from "@/components/TransferForm";
import { BookingSteps, CoastLine, TransferPrices, transferRoutes } from "@/components/transfer-blocks";
import { transferFaq } from "@/lib/transfer";
import { ALANYA, AYT, GZP, MAX_PAX, PLACES, routePrice } from "@/lib/transfer-booking";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const [ayt, gzp] = [routePrice(AYT, ALANYA), routePrice(GZP, ALANYA)];
  const title = tr("Трансфер из аэропорта Анталии в Аланию и из Газипаши: цены | AZPO", "Antalya and Gazipaşa airport to Alanya transfer: prices | AZPO");
  const description = tr(
    `Трансфер Анталия – Алания ${ayt} €, Газипаша – Алания ${gzp} € за минивэн Mercedes до ${MAX_PAX} человек. Свои машины и водители AZPO, встреча с табличкой, бронь подтверждает менеджер.`,
    `Antalya Airport to Alanya €${ayt}, Gazipaşa Airport to Alanya €${gzp} for a Mercedes minivan with up to ${MAX_PAX} people. AZPO's own cars and drivers, meet and greet, bookings confirmed by a manager.`, { fa: `از فرودگاه آنتالیا تا آلانیا ${ayt} یورو و از فرودگاه غازی‌پاشا تا آلانیا ${gzp} یورو با ون مرسدس برای حداکثر ${MAX_PAX} نفر. خودرو و رانندهٔ اختصاصی AZPO، استقبال در فرودگاه، تأیید رزرو توسط کارشناس.`, de: `Flughafen Antalya – Alanya ${ayt}\u00a0€, Flughafen Gazipaşa – Alanya ${gzp}\u00a0€ für einen Mercedes-Minivan mit bis zu ${MAX_PAX} Personen. Eigene Fahrzeuge und Fahrer von AZPO, Empfang mit Namensschild, persönliche Bestätigung der Buchung.` },
  );
  return { title: { absolute: title }, description, alternates: alternates(R.transfer), openGraph: { title, description, url: R.transfer, images: ["/img/transfer/vip-minivan-wide.webp"] } };
}

const Icon = ({ d, className = "" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={d} /></svg>
);
const PLANE = "M10.2 21.5 12 15l-4.5-.6L6 16H4l1.2-3.2L4 9.6h2l1.5 1.6L12 10.5 10.2 4h2.2l4 6.5 3.8-.3a1.8 1.8 0 0 1 0 3.6l-3.8-.3-4 8z";
const SEAT = "M8 3h5a2 2 0 0 1 2 2v7h3a2 2 0 0 1 2 2v4H9a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM9 21h9";
const SHIELD = "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3zm-3 9 2 2 4-4";
const TAG = "M3.5 12.5 12 4h7a1 1 0 0 1 1 1v7l-8.5 8.5a1.4 1.4 0 0 1-2 0l-6-6a1.4 1.4 0 0 1 0-2zM16 8.5h.01";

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
  const offers = transferRoutes().flatMap((r) => {
    const price = routePrice(r.from, r.to);
    return price ? [{ "@type": "Offer", name: [r.from, r.to].map((i) => tr(PLACES[i].ru, PLACES[i].en)).join(" – "), price, priceCurrency: "EUR", url: absUrl(R.transfer) }] : [];
  });
  return (
    <div className="overflow-x-clip pb-16">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "TaxiService", name: tr("Трансфер AZPO", "AZPO transfer"), url: absUrl(R.transfer), image: `${SITE_URL}/img/transfer/vip-minivan-wide.webp`, provider: { "@type": "Organization", name: "AZPO Estate", url: SITE_URL }, areaServed: ["Alanya", "Antalya", "Gazipaşa", "Side", "Belek", "Kemer"], offers }} />
      <div className="mx-auto max-w-[1600px] px-4 pt-5 sm:px-6 2xl:px-[50px]">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Услуги", "Services"), href: R.services }, { name: tr("Трансфер", "Transfer"), href: R.transfer }]} />
      </div>

      {/* ───────────── Hero and booking ───────────── */}
      <section className="px-2 sm:px-4">
        <div className="mx-auto grid max-w-[1600px] gap-2 lg:grid-cols-[1fr_minmax(0,600px)]">
          <div className="relative isolate flex flex-col overflow-hidden rounded-[32px] bg-brand-700 text-white sm:rounded-[40px]">
            <div aria-hidden className="absolute -start-24 -top-24 -z-10 h-80 w-80 rounded-full bg-brand-500 blur-3xl" />
            <div className="p-6 pb-5 sm:p-10 lg:p-14 lg:pb-10">
              <h1 className="text-balance text-[2.1rem] font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl xl:text-6xl">
                {mark(tr("Трансфер в Аланию *из аэропорта Анталии и Газипаши*", "Airport transfer to Alanya *from Antalya and Gazipaşa*"), "text-sky")}
              </h1>
              <p className="mt-4 max-w-xl text-pretty text-[17px] leading-relaxed text-white/85 sm:mt-5 sm:text-xl">
                {tr("Встретим с табличкой и довезём до двери на минивэне Mercedes. Цена за всю машину, и она известна заранее.", "We meet you with a name sign and drive you to the door in a Mercedes minivan. One price for the whole car, known in advance.")}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5 max-lg:hidden">
                <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn text-white ring-1 ring-white/35 hover:bg-white/10"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
                <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn text-white ring-1 ring-white/35 hover:bg-white/10"><MessengerIcon name="telegram" size={18} />Telegram</a>
                <a href={lineOf(curLang()).phoneHref} className="btn tabular-nums text-white ring-1 ring-white/35 hover:bg-white/10"><MessengerIcon name="phone" size={18} /><span dir="ltr">{lineOf(curLang()).phone}</span></a>
              </div>
            </div>
            <div className="relative h-[150px] sm:h-[260px] lg:h-auto lg:min-h-[320px] lg:flex-1">
              <Image src="/img/about/branch/antalya/antalya-2.webp" alt={tr("Чёрный минивэн Mercedes компании AZPO", "AZPO's black Mercedes minivan")} fill priority sizes="(max-width: 1023px) 100vw, 960px" className="object-cover object-[50%_62%]" />
            </div>
          </div>
          <div id="book" className="scroll-mt-24 rounded-[32px] bg-white p-4 sm:rounded-[40px] sm:p-8">
            <h2 className="mb-5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr("Быстрая бронь", "Quick booking")}</h2>
            <TransferForm />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* ───────────── Prices ───────────── */}
        <section id="prices" className="scroll-mt-28 pt-16 sm:pt-24">
          <SectionHead title={mark(tr("Сколько стоит *трансфер*", "What the *transfer* costs"))} sub={tr(`Цена за машину в одну сторону, до ${MAX_PAX} пассажиров. Обратно стоит столько же.`, `The price for the car one way, up to ${MAX_PAX} passengers. The way back costs the same.`, { fa: `قیمت برای کل خودرو و یک مسیر است، تا ${MAX_PAX} مسافر. قیمت مسیر برگشت نیز همین است.`, de: `Preis für das ganze Fahrzeug und eine Strecke, bis zu ${MAX_PAX} Fahrgäste. Die Rückfahrt kostet genauso viel.` })} />
          <CoastLine />
          <TransferPrices />
          <p className="mt-4 text-pretty text-center text-sm leading-relaxed text-ink/70">{tr("Расстояние и время примерные, без пробок. Едете в Авсаллар, Махмутлар или Каргыджак? Укажите адрес, менеджер подтвердит цену до двери.", "Distances and times are approximate, without traffic. Going to Avsallar, Mahmutlar or Kargıcak? Add the address, and the manager will confirm the price to your door.")}</p>
        </section>

        {/* ───────────── Confirmation ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={mark(tr("Как проходит *бронь*", "How a *booking* works"))} />
          <BookingSteps />
        </section>

        {/* ───────────── Why ───────────── */}
        <section className="pt-16 sm:pt-24">
          <SectionHead title={mark(tr("Почему трансфер *AZPO*", "Why AZPO *transfer*"))} sub={tr("Своя служба агентства: те же люди, что помогают вам с покупкой, встречают вас в аэропорту.", "The agency's own service: the same team that helps you buy meets you at the airport.")} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 sm:gap-4">
            <Perk icon={SHIELD} h={tr("Свои машины и лицензия", "Own cars and licence")}>{tr("Не перепродаём заказ: возят водители AZPO на машинах компании.", "We don't resell the order: AZPO drivers in company cars.")}</Perk>
            <Perk icon={PLANE} h={tr("Следим за рейсом", "We track your flight")}>{tr("Задержка рейса не страшна: водитель приедет к фактическому прилёту.", "A delayed flight is fine: the driver comes for the actual arrival.")}</Perk>
            <Perk icon={SEAT} h={tr("Детские кресла", "Child seats")}>{tr("Кресло или бустер по запросу, отметьте в заявке.", "A seat or booster on request, tick it in the form.")}</Perk>
            <Perk icon={TAG} h={tr("Цена заранее", "Price agreed in advance")}>{tr("Менеджер подтверждает стоимость до поездки, и она не меняется.", "The manager confirms the price before the trip, and it doesn't change.")}</Perk>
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
                <Image src="/img/about/branch/alanya/13.webp" alt={tr("Машина AZPO Estate", "AZPO Estate car")} fill sizes="(max-width: 1024px) 40vw, 280px" className="object-cover" />
              </div>
            </div>
            <div>
              <p className="eyebrow text-brand-500/90">{tr("Автопарк AZPO", "AZPO fleet")}</p>
              <h2 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-[2.6rem]">{mark(tr("Свои машины и *водители*", "Our own cars and *drivers*"))}</h2>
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

        <Faq items={transferFaq()} />
      </div>
    </div>
  );
}
