import Image from "next/image";
import Link from "next/link";
import { getAllProperties } from "@/lib/api";
import { geoIndex, listingPath, popular, type LinkItem } from "@/lib/catalog";
import { CONTACTS } from "@/lib/contacts";
import { cityName, districtName } from "@/lib/geo";
import { R } from "@/lib/routes";
import { isEn, tr } from "@/lib/lang";
import Logo from "./Logo";
import { FactIcon, MessengerIcon } from "./icons";

// Built per request: R and tr() follow the language of the page. The blog is Russian only.
const buyer = (): [string, string][] => [
  [R.service("citizenship"), tr("Гражданство за инвестиции", "Citizenship by investment")],
  [R.service("residence-permit"), tr("ВНЖ при покупке", "Residence permit with a purchase")],
  [R.service("due-diligence"), tr("Юридическая проверка", "Legal due diligence")],
  [R.service("after-sales"), tr("Сервис после покупки", "After-sales service")],
  [R.complexes, tr("Новостройки от застройщиков", "New builds from developers")],
  [R.transfer, tr("Трансфер из аэропорта", "Airport transfer")],
  [R.about, tr("О компании", "About us")],
  [R.team, tr("Команда", "Team")],
  [R.reviews, tr("Отзывы клиентов", "Client reviews")],
  ...(isEn() ? [] : ([[R.blog, "Блог"]] as [string, string][])),
  [R.contacts, tr("Контакты", "Contacts")],
];

function Col({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <nav aria-label={title}>
      <h3 className="mb-3 text-sm font-bold text-white">{title}</h3>
      <ul className="space-y-2 text-sm">
        {links.map(([href, label]) => (
          <li key={href}><Link href={href} className="text-white/80 transition-colors hover:text-sky">{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

const pill = "flex h-11 items-center justify-between gap-3 rounded-full bg-sand px-4 text-sm font-bold text-brand-500 transition-colors hover:bg-white sm:w-60";

/**
 * Footer of azpo.ru (photo under a brand-blue veil, rounded top, contacts, offices, AZPO Health),
 * plus the link columns of the SEO spec (6.3): top landings of Alanya, top districts, buyer pages.
 */
export default async function Footer() {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  const alanya: LinkItem[] = all.length ? popular(all, { city: "alanya", page: 1 }, geo).slice(0, 8) : [];
  const districts = [...geo.cities]
    .flatMap(([city, c]) => [...c.districts].map(([d, v]) => ({ city, d, name: v.name, count: v.count })))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <footer className="relative isolate mt-20 overflow-hidden rounded-t-[40px] text-white">
      <Image src="/img/about/cover.webp" alt="" fill loading="lazy" sizes="100vw" quality={60} className="-z-20 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[#2E5A90D4]" />

      <div className="mx-auto max-w-[1600px] px-5 pb-6 pt-10 sm:px-10 2xl:px-20">
        <div className="grid gap-10 md:grid-cols-2 xl:grid-cols-[1fr_1.4fr_1.1fr]">
          <div className="space-y-4">
            <Logo light lang={isEn() ? "en" : "ru"} />
            <a href={CONTACTS.phoneHref} className={pill}>
              <MessengerIcon name="phone" /> <span className="tabular-nums">{CONTACTS.phone}</span>
            </a>
            <a href={`mailto:${CONTACTS.email}`} className={pill}>
              <MessengerIcon name="mail" /> <span>{CONTACTS.email}</span>
            </a>
            <ul className="flex gap-2 pt-1">
              {([["Telegram", CONTACTS.telegram, "telegram"], ["WhatsApp", CONTACTS.whatsapp, "whatsapp"]] as const).map(([l, h, icon]) => (
                <li key={l}>
                  <a href={h} target="_blank" rel="noopener" aria-label={l} className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-brand-500 transition-colors hover:bg-white">
                    <MessengerIcon name={icon} />
                  </a>
                </li>
              ))}
              {[["Instagram", CONTACTS.instagram, "IG"], ["YouTube", CONTACTS.youtube, "YT"]].map(([l, h, s]) => (
                <li key={l}>
                  <a href={h} target="_blank" rel="noopener" aria-label={l} className="flex h-9 w-9 items-center justify-center rounded-full bg-sand text-[11px] font-bold text-brand-500 transition-colors hover:bg-white">{s}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 font-bold">{tr("Наши офисы", "Our offices")}</h3>
            <ul className="space-y-4 text-sm">
              {CONTACTS.offices.map((o) => (
                <li key={o.city} className="flex gap-3">
                  <FactIcon name="pin" size={22} className="mt-0.5 shrink-0" />
                  <span><b className="block">{tr(o.city, o.cityEn)}</b><span className="text-white/85">{o.address}</span></span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sister company, as on azpo.ru: "Другие отделы" → AZPO Health */}
          <div className="flex flex-col items-center text-center xl:items-start xl:text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-sand p-1"><Image src="/brand/azpo-health.webp" alt="" width={32} height={32} /></span>
              <span className="leading-none"><span className="block text-xl font-bold">AZPO</span><span className="block text-xs font-bold uppercase tracking-[0.2em]">Health</span></span>
            </div>
            <p className="mt-3 max-w-xs font-bold leading-snug">{tr("Ищете первоклассную медицинскую помощь во время отпуска в Турции?", "Looking for first-class medical care during your holiday in Turkey?")}</p>
            <p className="mt-3 text-sm font-bold uppercase">{tr("Другие отделы", "Other divisions")}</p>
            <a href="https://azpohealth.com" target="_blank" rel="noopener" className="mt-3 flex h-11 w-full max-w-xs items-center justify-center rounded-full border border-[#9d9d9d] bg-sand font-bold text-[#00797c] transition-colors hover:bg-[#00979A] hover:text-white">
              AZPOhealth.com
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-8 border-t border-white/25 pt-8 sm:grid-cols-3">
          <Col title={tr("Недвижимость в Алании", "Property in Alanya")} links={alanya.map((l) => [l.href, l.label.replace(/ (в Алании|in Alanya)$/, "")])} />
          <Col title={tr("Районы", "Areas")} links={districts.map((d) => [listingPath({ city: d.city, district: d.d }), `${districtName(d.d, d.name)}, ${cityName(d.city)}`])} />
          <Col title={tr("Покупателю", "For buyers")} links={buyer()} />
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/25 pt-5 text-sm text-white/85 sm:flex-row sm:justify-between">
          <span>Azpo Estate {new Date().getFullYear()}&nbsp;&nbsp;{tr("ИНН компании", "Company tax no.")}: 1270957690</span>
          <Link href={R.privacy} className="underline underline-offset-2 transition-colors hover:text-sky">{tr("Политика конфиденциальности", "Privacy policy")}</Link>
        </div>
      </div>
    </footer>
  );
}
