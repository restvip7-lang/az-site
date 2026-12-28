import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import BranchTabs from "@/components/BranchTabs";
import { SectionHead } from "@/components/ui";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import { getTeam } from "@/lib/team";
import MemberContacts from "@/components/MemberContacts";

// Texts, photos and structure come from azpo.ru/about: about the company, branches, team.
type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: { absolute: tr("О компании AZPO Estate: агентство недвижимости в Турции с 2003 года", "About AZPO Estate: a property agency in Turkey since 2003") },
    description: tr(
      "AZPO — ваш надежный партнер в сфере недвижимости. Узнайте о нашей компании, команде профессионалов и офисах в Алании и Анталии.",
      "AZPO is your reliable partner in property. Learn about our company, our team of professionals and our offices in Alanya and Antalya.",
    ),
    alternates: alternates(R.about),
    openGraph: { images: ["/img/about/cover.webp"] },
  };
}

const OFFICE = ["gallery/armn-11", "office/p3", "gallery/armn-10", "gallery/p1"].map((n) => `/img/about/${n}.webp`);
const GALLERY = ["p1", "armn-1", "p2", "armn-2", "armn-3", "p3", "armn-5", "p-5", "armn-6", "armn-7", "armn-8", "armn-12"].map((n) => `/img/about/gallery/${n}.webp`);

const BRANCHES = [
  {
    id: "alanya",
    city: "Алания",
    cityEn: "Alanya",
    title: "Филиал в Алании",
    titleEn: "Alanya branch",
    descEn: "Alanya, known for its warm climate and high quality of life, is a real magnet for property investment. Our team makes sure you get access to the best properties this beautiful region has to offer.",
    desc: "Аланья: известная своим тёплым климатом и высоким качеством жизни, является настоящим магнитом для инвестиций в недвижимость. Наша команда гарантирует, что Вы получите доступ к самым лучшим объектам недвижимости, которые может предложить этот прекрасный регион.",
    address: "Cumhuriyet Mahallesi Keykubat Bulvarı 270A/14 Alanya/Antalya",
    map: "https://maps.app.goo.gl/dGDjgEvqdE6rVY8C8",
    mapImg: "/img/about/maps/alanyamap.webp",
    photos: [15, 3, 1, 13, 16, 17, 14].map((n) => `/img/about/branch/alanya/${n}.webp`),
  },
  {
    id: "antalya",
    city: "Анталия",
    cityEn: "Antalya",
    title: "Филиал в Анталии",
    titleEn: "Antalya branch",
    descEn: "Antalya is the pearl of the Mediterranean, with a picturesque coastline, a mild climate and a special cosy atmosphere. The region combines the comfort of resort life with great opportunities for profitable property investment. AZPO's Antalya office will help you choose the property that fully matches your expectations and goals.",
    desc: "Анталия: жемчужина Средиземноморья с живописной береговой линией, мягким климатом и особой атмосферой уюта. Этот регион гармонично сочетает комфорт курортной жизни с широкими возможностями для выгодных инвестиций в недвижимость. Офис AZPO в Анталии поможет Вам подобрать оптимальный объект, полностью соответствующий Вашим ожиданиям и целям.",
    address: "Fener mahallesi Bülent Ecevit Bulvarı Özdemir Plaza № 42/1, 07230 Muratpaşa/Antalya",
    map: "https://maps.app.goo.gl/uEwvNmATVzCg7hXm6",
    mapImg: "/img/about/maps/antalyamap.webp",
    photos: [1, 5, 4, 7, 8, 15, 14, 13, 12, 11, 10, 3, 2, 6].map((n) => `/img/about/branch/antalya/antalya-${n}.webp`),
  },
];



const tabs = () => [["#company", tr("О компании", "About us")], ["#branches", tr("Наши отделения", "Our branches")], ["#team", tr("Наша команда", "Our team")]];

export default async function About({ params }: Props) {
  setLang((await params).lang);
  const en = isEn();
  const branches = BRANCHES.map((b) => (en ? { ...b, city: b.cityEn, title: b.titleEn, desc: b.descEn } : b));
  const team = await getTeam();
  return (
    <div className="overflow-x-clip">
      {/* ───────────── Hero ───────────── */}
      <section className="px-2 pt-3 sm:px-4">
        <div className="relative isolate mx-auto flex min-h-[460px] max-w-[1600px] flex-col justify-end overflow-hidden rounded-[40px] bg-brand-900 sm:min-h-[620px] lg:rounded-[40px]">
          <Image src="/img/about/cover.webp" alt={tr("Команда AZPO Estate", "The AZPO Estate team")} fill priority sizes="100vw" className="-z-20 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />
          <div aria-hidden className="absolute -bottom-2 right-[8%] -z-10 hidden h-[45%] w-[9%] -skew-x-[14deg] bg-gradient-to-b from-brand-500 to-brand-700 opacity-90 lg:block" />
          <div aria-hidden className="absolute -bottom-2 right-[2%] -z-10 hidden h-[22%] w-[7%] skew-x-[14deg] bg-gradient-to-b from-brand-200 to-sand opacity-90 lg:block" />
          <div className="mx-auto w-full max-w-7xl px-5 pb-8 text-white sm:px-10 sm:pb-14">
            <p className="eyebrow animate-rise text-sky">{tr("О компании", "About us")}</p>
            <h1 className="mt-3 max-w-4xl text-balance border-l-4 border-sky pl-4 text-4xl font-bold leading-[1] tracking-[-0.04em] sm:text-6xl">
              {tr("Агентство недвижимости AZPO Estate", "AZPO Estate property agency")} <span className="font-light">{tr("в Турции с 2003 года", "in Turkey since 2003")}</span>
            </h1>
            <p className="mt-5 max-w-xl animate-rise text-lg text-white/85 [animation-delay:120ms] sm:text-2xl">{tr("Ваш путь к выгодным инвестициям и дому мечты", "Your path to profitable investment and your dream home")}</p>
          </div>
        </div>
      </section>

      {/* ───────────── Section tabs ───────────── */}
      <nav aria-label={tr("Разделы страницы", "Page sections")} className="mx-auto mt-6 flex max-w-7xl justify-center px-4 sm:px-6">
        <ul className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-white/90 p-1.5 shadow-[0_10px_30px_-18px_rgb(22_52_87/0.5)] ring-1 ring-brand-500/10 backdrop-blur">
          {tabs().map(([href, label]) => (
            <li key={href}>
              <a href={href} className="block whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-bold sm:text-sm text-brand-500 transition-colors hover:bg-brand-500 hover:text-white sm:px-6">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ───────────── About ───────────── */}
      <section id="company" className="mx-auto max-w-7xl scroll-mt-36 px-4 pt-16 sm:px-6 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div>
            <SectionHead n="01" kicker={tr("О компании", "About us")} title={en ? <>In the <span className="slant">Turkish</span> market since 2003</> : <>На рынке <span className="slant">Турции</span> с 2003 года</>} />
            <p className="text-lg leading-relaxed text-brand-500 sm:text-xl">
              {tr("С 2003 года AZPO занимает лидирующие позиции на рынке недвижимости Турции, помогая тысячам клиентов приобретать дома мечты и делать прибыльные инвестиции. Выбирая AZPO, Вы доверяете не просто агентству — Вы становитесь партнёром команды, которая делает всё, чтобы Ваш путь к недвижимости был комфортным, безопасным и успешным.", "Since 2003 AZPO has been a leader in the Turkish property market, helping thousands of clients buy their dream homes and make profitable investments. When you choose AZPO, you are not just trusting an agency: you become a partner of a team that does everything to make your path to property comfortable, safe and successful.")}
            </p>
            <p className="mt-5 leading-relaxed text-ink/75">
              {tr("Мы понимаем, что покупка недвижимости — это важный этап в жизни, и стремимся сделать этот процесс максимально простым. От первого обращения и просмотров объектов до переговоров и оформления документов, мы сопровождаем Вас на каждом этапе, предоставляя поддержку и профессиональные рекомендации.", "We understand that buying property is an important step in life, and we aim to make the process as simple as possible. From your first enquiry and viewings to negotiations and paperwork, we support you at every stage with help and professional advice.")}
            </p>
            <p className="mt-6 inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-[20px] bg-white px-4 py-3 text-sm text-slate-600">
              <span className="font-bold text-ink">{tr("Лицензия № 0703734", "Licence no. 0703734")}</span>
              <span>{tr("Taşınmaz Ticareti Yetki Belgesi, разрешение Министерства торговли Турции на сделки с недвижимостью", "Taşınmaz Ticareti Yetki Belgesi, the Turkish Ministry of Trade's authorisation for property transactions")}</span>
            </p>
          </div>
          <div className="grid grid-cols-6 grid-rows-[repeat(4,92px)] gap-2 sm:grid-rows-[repeat(4,120px)] sm:gap-3">
            {OFFICE.slice(0, 4).map((src, i) => (
              <div key={src} className={`relative overflow-hidden ${["col-span-4 row-span-2 rounded-[30px_8px_8px_8px]", "col-span-2 row-span-2 rounded-[8px_8px_30px_8px]", "col-span-2 row-span-2 rounded-[8px_8px_8px_30px]", "col-span-4 row-span-2 rounded-[8px_8px_30px_8px]"][i]}`}>
                <Image src={src} alt={tr("Офис AZPO", "AZPO office")} fill sizes="(max-width: 1024px) 60vw, 420px" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── Video ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHead n="02" kicker={tr("AZPO на YouTube", "AZPO on YouTube")} title={en ? <>Property tours and client <span className="slant">reviews</span></> : <>Обзоры объектов и <span className="slant">отзывы</span> клиентов</>} align="right" />
        <a href={CONTACTS.youtube} target="_blank" rel="noopener" className="group relative block aspect-[4/3] overflow-hidden rounded-[40px] bg-ink sm:aspect-video">
          <Image src="/img/about/branch/antalya/antalya-4.webp" alt={tr("Офис AZPO в Анталии", "AZPO office in Antalya")} fill sizes="(max-width: 1280px) 100vw, 1232px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
          <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[20px] bg-white text-brand-500 shadow-2xl transition-[background-color,color,scale] duration-200 ease-out group-hover:scale-105 group-hover:bg-sky group-hover:text-ink sm:h-24 sm:w-24">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden><path d="M8 5.5v13l11-6.5z" /></svg>
          </span>
          <span className="absolute inset-x-6 bottom-5 text-white sm:inset-x-10 sm:bottom-8">
            <span className="block font-bold sm:text-xl">{tr("Смотреть видео на YouTube-канале AZPO", "Watch videos on AZPO's YouTube channel")}</span>
            <span className="mt-1 block text-sm text-white/80 sm:text-base">{tr("Квартиры и комплексы, районы Алании и Анталии, отзывы покупателей", "Apartments and complexes, districts of Alanya and Antalya, buyer reviews")}</span>
          </span>
        </a>
      </section>

      {/* ───────────── Why AZPO ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHead n="03" kicker={tr("Наши ценности", "Our values")} title={en ? <>Why work with <span className="slant">AZPO Estate</span>?</> : <>Зачем работать с <span className="slant">AZPO Estate</span>?</>} />
        <div className="relative pr-0 lg:pr-48">
          <div aria-hidden className="absolute bottom-0 right-16 hidden h-full w-28 -skew-x-[20deg] rounded-[40px_0_40px_0] bg-brand-500 lg:block" />
          <div aria-hidden className="absolute bottom-0 right-0 hidden h-1/2 w-24 skew-x-[15deg] rounded-[0_20px_0_20px] bg-sky lg:block" />
          <p className="hatch-light relative z-10 rounded-[40px] bg-brand-500 p-8 text-lg font-bold leading-relaxed text-white sm:p-12 sm:text-xl lg:rounded-[40px]">
            {tr("Доверие и прозрачность — основа нашей работы. Эти ценности лежат в её фундаменте. Мы придерживаемся чёткой коммуникации и профессионального сопровождения на каждом этапе сделки, гарантируя безопасность, юридическую чистоту и отсутствие лишних волнений. Наша главная цель — чтобы Вы чувствовали уверенность в каждом Своём решении. В агентстве недвижимости AZPO мы создаём для Вас комфортный и надёжный путь к успешной сделке. Позвольте нам помочь Вам найти идеальный объект и выгодно инвестировать в динамично развивающийся рынок недвижимости Турции!", "Trust and transparency are the basis of our work; these values are its foundation. We keep communication clear and support you professionally at every stage of the deal, so the purchase is safe, legally sound and free of needless worry. Our main goal is for you to feel confident in every decision you make. At AZPO we create a comfortable and reliable path to a successful purchase. Let us help you find the ideal property and invest profitably in Turkey's fast-growing property market!")}
          </p>
        </div>
      </section>

      {/* ───────────── Gallery ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHead n="04" kicker={tr("Галерея AZPO", "AZPO gallery")} title={en ? <>Inside our <span className="slant">offices</span></> : <>Наши <span className="slant">офисы</span> изнутри</>} align="right" />
        <div className="columns-2 gap-2 sm:gap-3 lg:columns-3">
          {GALLERY.map((src, i) => (
            <div key={src} className={`reveal relative mb-2 break-inside-avoid overflow-hidden sm:mb-3 ${i % 2 ? "rounded-[20px]" : "rounded-[20px]"} ${i % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/3]"}`}>
              <Image src={src} alt={tr("Офис AZPO", "AZPO office")} fill sizes="(max-width: 1024px) 50vw, 400px" className="object-cover transition-transform duration-700 ease-out hover:scale-105" />
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── Branches ───────────── */}
      <section id="branches" className="mx-auto max-w-7xl scroll-mt-36 px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHead
          n="05"
          kicker={tr("Наши отделения", "Our branches")}
          title={en ? <>Two offices on the <span className="slant">coast</span></> : <>Два офиса на <span className="slant">побережье</span></>}
          sub={tr("Наши обязательства не заканчиваются после покупки недвижимости. Мы предоставляем широкий спектр послепродажных услуг, включая управление недвижимостью, координацию ремонта и помощь с юридическими документами. В AZPO мы не просто продаём квартиры — мы строим долгосрочные отношения, основанные на доверии, внимании к деталям и искренней заботе о Ваших интересах.", "Our commitment doesn't end when you buy a property. We offer a wide range of after-sales services, including property management, renovation coordination and help with legal documents. At AZPO we don't just sell apartments: we build long-term relationships based on trust, attention to detail and genuine care for your interests.")}
        />
        <BranchTabs label={tr("Офисы", "Offices")} tabs={branches.map((b) => ({ id: b.id, label: b.city }))}>
          {branches.map((b) => (
            <article key={b.id} className="overflow-hidden rounded-[40px] bg-white">
              <div className="grid lg:grid-cols-2">
                <div className="p-6 sm:p-10">
                  <h3 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{b.title}</h3>
                  <p className="mt-4 leading-relaxed text-ink/75">{b.desc}</p>
                  <dl className="mt-6 space-y-3 text-sm">
                    <div>
                      <dt className="eyebrow text-brand-500/90">{tr("Адрес", "Address")}</dt>
                      <dd className="mt-1 font-bold text-ink">{b.address}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow text-brand-500/90">{tr("Телефон", "Phone")}</dt>
                      <dd className="mt-1"><a href="tel:+905455550555" className="font-bold tabular-nums text-brand-500">+90 545 555 0 555</a></dd>
                    </div>
                  </dl>
                  <a href={b.map} target="_blank" rel="noopener" className="btn btn-primary mt-6">{tr("Открыть на карте", "Open the map")}</a>
                </div>
                <a href={b.map} target="_blank" rel="noopener" aria-label={tr(`${b.title} на карте`, `${b.title} on the map`)} className="relative block min-h-[240px] bg-brand-100">
                  <Image src={b.mapImg} alt="" fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
                </a>
              </div>
              <ul className="no-scrollbar flex snap-x gap-2 overflow-x-auto p-2" aria-label={tr(`Фото: ${b.title}`, `Photos: ${b.title}`)}>
                {b.photos.map((src) => (
                  <li key={src} className="relative aspect-[4/3] w-60 shrink-0 snap-start overflow-hidden rounded-[20px] sm:w-72">
                    <Image src={src} alt={b.title} fill sizes="288px" className="object-cover" />
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </BranchTabs>
      </section>

      {/* ───────────── Team ───────────── */}
      <section id="team" className="mx-auto max-w-7xl scroll-mt-36 px-4 pt-20 sm:px-6 sm:pt-28">
        <SectionHead
          n="06"
          kicker={tr("Наша команда", "Our team")}
          title={en ? <>The people who <span className="slant">handle</span> your purchase</> : <>Люди, которые <span className="slant">ведут</span> вашу сделку</>}
          align="right"
          sub={tr("Доверие и прозрачность — основа нашего бизнеса. Выбирая AZPO, Вы сотрудничаете с командой, которая ставит Ваши интересы на первое место. Мы здесь, чтобы помочь Вам принимать взвешенные решения, делать ценные инвестиции и достигать Ваших целей.", "Trust and transparency are the basis of our business. When you choose AZPO, you work with a team that puts your interests first. We are here to help you make informed decisions, invest wisely and reach your goals.")}
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {team.map((m) => ({ ...m, name: en ? m.nameEn : m.name, role: en ? m.roleEn : m.role })).map((m, i) => { const { name, role, photo } = m; return (
            <li key={photo} className="reveal group">
              <div className={`relative aspect-[4/5] overflow-hidden bg-brand-100 ${i % 2 ? "rounded-[20px]" : "rounded-[20px]"}`}>
                <Image src={photo} alt={name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-brand-900/80 to-transparent opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100" />
              </div>
              <p className="mt-3 flex items-start gap-2 font-bold leading-tight text-ink">
                {name}
              </p>
              <p className="mt-1 pl-3.5 text-sm text-slate-600">{role}</p>
              <div className="pl-3.5"><MemberContacts m={m} en={en} /></div>
            </li>
          ); })}
        </ul>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-[28px] bg-white p-6 sm:p-8">
          <div>
            <p className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tr("Хотите работать с нами?", "Want to work with us?")}</p>
            <p className="mt-1 text-pretty text-slate-600">{tr("Посмотрите вакансии в Алании и Анталии или пришлите резюме.", "See the vacancies in Alanya and Antalya or send your CV.")}</p>
          </div>
          <Link href={R.careers} className="btn btn-primary">{tr("Вакансии", "Careers")}</Link>
        </div>
      </section>
    </div>
  );
}
