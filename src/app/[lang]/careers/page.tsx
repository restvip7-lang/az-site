import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { officeName } from "@/lib/careers";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { curLang, isEn, setLang, tr } from "@/lib/lang";
import { LEADER_SLUG } from "@/lib/leader";
import { R, routes } from "@/lib/routes";
import { getTeam } from "@/lib/team";
import { openVacancies } from "@/lib/vacancies";
import { seoFor, withSeo } from "@/lib/admin/seo";
import CareersForm from "@/components/CareersForm";
import { OfficeCard, VacancyFacts } from "@/components/careers-blocks";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { Arrow } from "@/components/ui";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  const title = tr("Вакансии AZPO Estate: работа в агентстве недвижимости в Турции", "Jobs at AZPO Estate: work at a property agency in Turkey");
  const description = tr(
    "Работа в агентстве недвижимости AZPO Estate в Алании и Анталии. Открытые вакансии и форма, через которую можно прислать резюме.",
    "Work at the AZPO Estate property agency in Alanya and Antalya. Open vacancies and a form to send your CV.",
  );
  return withSeo(
    { title: { absolute: title }, description, alternates: alternates(R.careers), openGraph: { title, description, url: R.careers, images: ["/img/about/cover.webp"] } },
    await seoFor(R.careers),
  );
}

export default async function Careers({ params }: Props) {
  setLang((await params).lang);
  const en = isEn();
  const open = await openVacancies(curLang());
  const inRussian = en && !open.length ? (await openVacancies("ru")).length : 0;
  const people = (await getTeam()).filter((m) => m.photo).slice(0, 6);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Вакансии", "Careers"), href: R.careers }]} />

      <header className="grid gap-3 lg:grid-cols-[1fr_1.1fr] lg:gap-5">
        <div className="flex flex-col rounded-[32px] bg-white p-6 sm:p-10 lg:rounded-[40px]">
          <p className="eyebrow text-brand-500/90">{tr("Вакансии", "Careers")}</p>
          <h1 className="mt-3 text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] text-ink sm:text-5xl">{en ? <>Work at AZPO Estate in <span className="slant">Alanya and Antalya</span></> : <>Работа в AZPO Estate в <span className="slant">Алании и Анталии</span></>}</h1>
          <p className="mt-5 max-w-lg text-pretty leading-relaxed text-slate-600 sm:text-lg">{tr("С 2003 года помогаем покупать недвижимость в Турции: подбираем объекты, ведём сделку и остаёмся с клиентом после покупки. Два офиса на побережье, работаем на русском, английском и турецком.", "Since 2003 we have helped people buy property in Turkey: we find homes, handle the deal and stay with the client after the purchase. Two offices on the coast; we work in Russian, English and Turkish.")}</p>
          <div className="mt-8 flex flex-wrap gap-3 lg:mt-auto lg:pt-10">
            <a href="#apply" className="btn btn-primary">{tr("Прислать резюме", "Send your CV")}</a>
            {open.length > 0 && <a href="#open" className="btn btn-ghost">{tr("Открытые вакансии", "Open vacancies")} · {open.length}</a>}
          </div>
        </div>
        <div className="relative min-h-[240px] overflow-hidden rounded-[32px] bg-brand-900 sm:min-h-[380px] lg:min-h-[480px] lg:rounded-[40px]">
          <Image src="/img/about/cover.webp" alt={tr("Команда AZPO Estate", "The AZPO Estate team")} fill priority sizes="(max-width: 1024px) 100vw, 660px" className="object-cover object-[45%_50%]" />
        </div>
      </header>

      <section id="open" aria-labelledby="open-h" className="scroll-mt-32 pt-14 sm:pt-20">
        <h2 id="open-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Открытые вакансии", "Open vacancies")}</h2>
        {open.length > 0 ? (
          <ul className="mt-6 grid gap-3 sm:gap-4">
            {open.map((v) => (
              <li key={v.id} className="group relative flex flex-col gap-5 rounded-[28px] bg-white p-6 transition-shadow duration-200 hover:shadow-[0_24px_48px_-32px_rgb(22_52_87/0.7)] sm:p-8 lg:flex-row lg:items-center lg:gap-10">
                <div className="min-w-0 flex-1">
                  <h3 className="text-balance text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">
                    <Link href={R.vacancy(v.slug)} className="after:absolute after:inset-0 after:rounded-[28px] group-hover:text-brand-500">{v.title}</Link>
                  </h3>
                  {v.intro && <p className="mt-2 max-w-3xl text-pretty leading-relaxed text-slate-600">{v.intro}</p>}
                  <VacancyFacts v={v} className="mt-4" />
                </div>
                <span aria-hidden className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white transition-[background-color,translate] duration-200 group-hover:translate-x-1 group-hover:bg-sky lg:flex"><Arrow /></span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-[28px] bg-white p-6 sm:p-8">
            {inRussian ? (
              <p className="max-w-2xl text-pretty leading-relaxed text-slate-600">
                Our open vacancies are described in Russian: <Link href={routes("ru").careers} hrefLang="ru" className="font-bold text-brand-500 underline underline-offset-2">see the Russian page</Link>. You can also send your CV below.
              </p>
            ) : (
              <>
                <p className="text-lg font-bold text-ink">{tr("Сейчас открытых вакансий нет.", "There are no open vacancies right now.")}</p>
                <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-slate-600">{tr("Пришлите резюме, мы напишем, когда появится место.", "Send us your CV and we will write when a position opens.")}</p>
              </>
            )}
          </div>
        )}
      </section>

      <section id="apply" aria-labelledby="apply-h" className="scroll-mt-32 pt-14 sm:pt-20">
        <div className="grid overflow-hidden rounded-[32px] bg-white lg:grid-cols-2 lg:rounded-[40px]">
          <div className="p-6 sm:p-10">
            <h2 id="apply-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{tr("Прислать резюме", "Send your CV")}</h2>
            <p className="mb-6 mt-2 text-pretty text-slate-600">{open.length ? tr("Выберите вакансию или оставьте резюме на будущее.", "Choose a vacancy or leave your CV for the future.") : tr("Расскажите, чем хотите заниматься и где живёте.", "Tell us what you would like to do and where you live.")}</p>
            <CareersForm vacancies={open.map((v) => ({ id: v.id, title: v.title, where: officeName(v.office, curLang()) }))} />
          </div>
          <div className="relative order-first min-h-[220px] bg-brand-900 sm:min-h-[320px] lg:order-none">
            <Image src="/img/about/branch/antalya/antalya-5.webp" alt={tr("Рабочий зал офиса AZPO в Анталии", "The open-plan floor of AZPO's Antalya office")} fill sizes="(max-width: 1024px) 100vw, 620px" className="object-cover object-[60%_50%]" />
          </div>
        </div>
      </section>

      <section aria-labelledby="where-h" className="pt-14 sm:pt-20">
        <h2 id="where-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Где мы работаем", "Where we work")}</h2>
        <ul className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2">
          {CONTACTS.offices.map((o) => <OfficeCard key={o.id} o={o} />)}
        </ul>
      </section>

      {people.length > 0 && (
        <section aria-labelledby="people-h" className="pt-14 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h2 id="people-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("С кем вы будете работать", "Who you will work with")}</h2>
            <Link href={R.team} className="font-bold text-brand-500 underline underline-offset-4 hover:text-sky">{tr("Вся команда", "The whole team")}</Link>
          </div>
          <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
            {people.map((m) => (
              <li key={m.id} className="relative">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] bg-brand-100">
                  <Image src={m.photo} alt={en ? m.nameEn : m.name} fill sizes="(max-width: 1024px) 33vw, 200px" className="object-cover" />
                </div>
                <p className="mt-2 text-sm font-bold leading-tight text-ink">{m.leader ? <Link href={R.member(LEADER_SLUG)} className="after:absolute after:inset-0 hover:text-brand-500">{en ? m.nameEn : m.name}</Link> : en ? m.nameEn : m.name}</p>
                <p className="mt-0.5 text-xs leading-snug text-slate-600 sm:text-[13px]">{en ? m.roleEn : m.role}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
