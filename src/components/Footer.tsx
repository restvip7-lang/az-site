import Image from "next/image";
import Link from "next/link";
import { getAllProperties } from "@/lib/api";
import { geoIndex, listingPath, popular, type LinkItem } from "@/lib/catalog";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { cityName, districtName } from "@/lib/geo";
import { faFeatured } from "@/lib/fa/guide-menu";
import { guideMenu } from "@/lib/guide/menu";
import { GER_LANGS } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { asksFirst } from "@/lib/cookie-choice";
import { comma, isEn, tr, curLang } from "@/lib/lang";
import FooterBandText from "./FooterBandText";
import Logo from "./Logo";
import { FactIcon, MessengerIcon } from "./icons";

// Built per request: R and tr() follow the language of the page. The blog is Russian only.
const guide = (): [string, string][] => [
  ...[...guideMenu(), ...faFeatured()].map((g) => [g.href, g.label] as [string, string]),
  [R.prices, tr("Цены по городам и районам", "Prices by city and district")],
  [R.areas, tr("Районы Анталии", "Areas of Antalya")],
  [R.alerts, tr("Подписка на новые объекты", "New property alerts")],
  ...(curLang() === "ru" ? ([[R.kazakhstan, "Гражданам Казахстана"]] as [string, string][]) : []),
  ...(GER_LANGS.includes(curLang()) ? ([[R.germany, tr("Покупателям из Германии", "Buyers from Germany", { de: "Käufer aus Deutschland" })]] as [string, string][]) : []),
  ...(isEn() ? [] : ([[R.faq, tr("Вопросы и ответы", "Questions and answers")]] as [string, string][])),
];
const services = (): [string, string][] => [
  [R.service("citizenship"), tr("Гражданство за инвестиции", "Citizenship by investment")],
  [R.service("residence-permit"), tr("ВНЖ при покупке", "Residence permit with a purchase")],
  [R.service("due-diligence"), tr("Юридическая проверка", "Legal due diligence")],
  ...(isEn() ? [] : ([[R.service("viewing-tour"), tr("Ознакомительный тур", "Viewing tour")]] as [string, string][])),
  [R.service("after-sales"), tr("Сервис после покупки", "After-sales service")],
  [R.transfer, tr("VIP-трансфер из аэропорта", "VIP airport transfer")],
  [R.services, tr("Все услуги", "All services")],
];
const company = (): [string, string][] => [
  [R.about, tr("О компании", "About us")],
  [R.team, tr("Команда", "Team")],
  [R.careers, tr("Вакансии", "Careers")],
  [R.reviews, tr("Отзывы клиентов", "Client reviews")],
  ...(isEn() ? [] : ([[R.blog, tr("Блог", "Blog")]] as [string, string][])),
  [R.contacts, tr("Контакты", "Contacts")],
];

function Col({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-white/60">{title}</h3>
      <ul className="space-y-2.5 text-[15px]">
        {links.map(([href, label]) => (
          <li key={href}><Link href={href} className="text-white/90 transition-colors hover:text-sky">{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

const round = "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/25 transition-colors";

/**
 * A contact band above a solid dark-blue footer: logo, offices, phone and messengers on the left,
 * the link columns of the SEO spec (6.3) on the right: top landings of Alanya, top areas, the buyer's guide, services, company.
 */
export default async function Footer() {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  const alanya: LinkItem[] = all.length ? popular(all, { city: "alanya", page: 1 }, geo).slice(0, 7) : [];
  const districts = [...geo.cities]
    .flatMap(([city, c]) => [...c.districts].map(([d, v]) => ({ city, d, name: v.name, count: v.count })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 7);

  return (
    <footer className="mt-24 px-2 sm:px-5">
      <div className="relative z-10 mx-auto -mb-16 max-w-[1280px] rounded-[30px] bg-brand-500 px-6 py-8 text-white shadow-[0_30px_60px_-30px_rgb(22_52_87/0.8)] sm:rounded-[40px] sm:px-12 sm:py-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <FooterBandText />
          <div className="grid grid-cols-1 gap-2 font-bold sm:grid-cols-3 lg:w-[540px]">
            <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] transition-[filter] hover:brightness-95"><MessengerIcon name="whatsapp" />WhatsApp</a>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#2aabee] transition-[filter] hover:brightness-95"><MessengerIcon name="telegram" />Telegram</a>
            <a href={lineOf(curLang()).phoneHref} className="flex h-12 items-center justify-center gap-2 rounded-full bg-white text-brand-500 transition-colors hover:bg-sand"><MessengerIcon name="phone" />{tr("Позвонить", "Call")}</a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1600px] rounded-t-[30px] bg-brand-900 px-5 pb-6 pt-28 text-white sm:rounded-t-[40px] sm:px-10 2xl:px-20">
        <div className="grid gap-10 lg:grid-cols-[340px_1fr] lg:gap-16">
          <div className="space-y-6">
            <Logo light lang={curLang()} />
            <p className="max-w-xs text-[15px] text-white/80">{tr("Помогаем купить недвижимость в Турции с 2003 года: подбор, проверка, сделка и сервис после покупки.", "Helping people buy property in Turkey since 2003: search, checks, the deal and after-sales service.")}</p>
            <ul className="space-y-3 text-[14px]">
              {CONTACTS.offices.map((o) => (
                <li key={o.city} className="flex gap-2.5">
                  <FactIcon name="pin" size={20} className="mt-0.5 shrink-0 text-sky" />
                  <span><Link href={R.office(o.id)} className="font-bold hover:text-sky">{tr(o.city, o.cityEn)}</Link><br /><span className="text-white/75" dir="ltr">{o.address}</span></span>
                </li>
              ))}
            </ul>
            <p>
              <a href={lineOf(curLang()).phoneHref} className="text-xl font-bold tabular-nums hover:text-sky"><span dir="ltr">{lineOf(curLang()).phone}</span></a><br />
              <a href={`mailto:${CONTACTS.email}`} className="text-[15px] text-white/75 hover:text-white">{CONTACTS.email}</a>
            </p>
            <ul className="flex flex-wrap gap-2">
              <li><a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" aria-label="WhatsApp" className={`${round} hover:bg-[#25d366] hover:ring-[#25d366]`}><MessengerIcon name="whatsapp" size={18} /></a></li>
              <li><a href={CONTACTS.telegram} target="_blank" rel="noopener" aria-label="Telegram" className={`${round} hover:bg-[#229ed9] hover:ring-[#229ed9]`}><MessengerIcon name="telegram" size={18} /></a></li>
              <li><a href={CONTACTS.instagram} target="_blank" rel="noopener" aria-label="Instagram" className={`${round} hover:bg-[#e1306c] hover:ring-[#e1306c]`}><MessengerIcon name="instagram" size={18} /></a></li>
              <li><a href={CONTACTS.youtube} target="_blank" rel="noopener" aria-label="YouTube" className={`${round} hover:bg-[#ff0000] hover:ring-[#ff0000]`}><MessengerIcon name="youtube" size={20} /></a></li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-3 xl:grid-cols-5">
            <Col title={tr("Недвижимость в Алании", "Property in Alanya")} links={alanya.map((l) => [l.href, l.label.replace(/ (в Алании|in Alanya)$/, "")])} />
            <Col title={tr("Районы", "Areas")} links={districts.map((d) => [listingPath({ city: d.city, district: d.d }), `${districtName(d.d, d.name)}${comma(curLang())}${cityName(d.city)}`])} />
            <Col title={tr("Покупателю", "Buyer's guide")} links={guide()} />
            <Col title={tr("Услуги", "Services")} links={services()} />
            <Col title={tr("Компания", "Company")} links={company()} />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/15 pt-5 text-[13px] text-white/70 sm:flex-row sm:items-center">
          <span>© AZPO Estate, {tr("с 2003 года", "since 2003")} · {tr("ИНН", "Tax no.")} 1270957690 · {tr("Лицензия", "Licence")} 0703734</span>
          <Link href={R.privacy} className="underline-offset-2 hover:text-white hover:underline sm:ms-auto">{tr("Политика конфиденциальности", "Privacy policy")}</Link>
          {asksFirst(curLang()) && <Link href={`${R.privacy}#cookies`} className="underline-offset-2 hover:text-white hover:underline">Cookie-Einstellungen</Link>}
          <a href="https://azpohealth.com" target="_blank" rel="noopener" className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 transition-colors hover:bg-white/20">
            <Image src="/brand/azpo-health.webp" alt="" width={18} height={18} />AZPO Health · {tr("медицина в Турции", "medical care in Turkey")}
          </a>
        </div>
      </div>
    </footer>
  );
}
