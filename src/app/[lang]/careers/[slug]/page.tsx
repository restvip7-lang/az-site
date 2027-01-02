import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { officeName } from "@/lib/careers";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { curLang, setLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import { JsonLd } from "@/lib/site";
import { findVacancy, openVacancies, vacancyLd } from "@/lib/vacancies";
import CareersForm from "@/components/CareersForm";
import { OfficeCard, VacancyFacts } from "@/components/careers-blocks";
import { Breadcrumbs } from "@/components/catalog-blocks";

export const revalidate = 600;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ lang: string; slug: string }> };

const names = () => ({ duties: tr("Чем предстоит заниматься", "What you will do"), wanted: tr("Кого мы ищем", "Who we are looking for"), terms: tr("Условия", "What we offer") });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  setLang(lang);
  const found = await findVacancy(slug, curLang());
  if (!found?.vacancy) return {};
  const v = found.vacancy;
  const where = officeName(v.office, curLang());
  const title = tr(`${v.title}: вакансия в AZPO Estate, ${where}`, `${v.title}: job at AZPO Estate, ${where}`, { fa: `${v.title}: استخدام در AZPO Estate، ${where}`, de: `${v.title}: Stelle bei AZPO Estate, ${where}` });
  const description = v.intro || tr(`Вакансия «${v.title}» в агентстве недвижимости AZPO Estate, ${where}. Обязанности, требования, условия и форма отклика.`, `${v.title} at the AZPO Estate property agency, ${where}. Duties, requirements, terms and an application form.`, { fa: `${v.title} در آژانس املاک AZPO Estate، ${where}. وظایف، شرایط، مزایا و فرم درخواست.`, de: `${v.title} bei der Immobilienagentur AZPO Estate, ${where}. Aufgaben, Anforderungen, Konditionen und Bewerbungsformular.` });
  return {
    title: { absolute: title },
    description,
    alternates: alternates(R.vacancy(slug), found.langs),
    ...(v.status === "open" ? {} : { robots: { index: false, follow: true } }),
    openGraph: { title, description, url: R.vacancy(slug), images: ["/img/about/cover.webp"] },
  };
}

export default async function VacancyPage({ params }: Props) {
  const { lang, slug } = await params;
  setLang(lang);
  const found = await findVacancy(slug, curLang());
  if (!found) notFound();
  const v = found.vacancy;
  if (!v) redirect(R.careers); // no text in this language
  const open = v.status === "open";
  const others = (await openVacancies(curLang())).filter((o) => o.id !== v.id);
  const n = names();
  const offices = CONTACTS.offices.filter((o) => v.office === "both" || o.id === v.office);
  const blocks = [{ title: n.duties, items: v.duties }, { title: n.wanted, items: v.wanted }, { title: n.terms, items: v.terms }].filter((b) => b.items.length);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      {open && <JsonLd data={vacancyLd(v, curLang(), n)} />}
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Вакансии", "Careers"), href: R.careers }, { name: v.title, href: R.vacancy(slug) }]} />

      <div className="grid items-start gap-3 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
        <article className="rounded-[32px] bg-white p-6 sm:p-10 lg:rounded-[40px]">
          <h1 className="text-balance text-3xl font-bold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl">{v.title}</h1>
          <VacancyFacts v={v} className="mt-5" />
          {!open && (
            <p className="mt-6 rounded-[20px] bg-sand p-5 text-pretty font-bold text-ink">{tr("Это место уже занято. Посмотрите другие вакансии или пришлите резюме на будущее.", "This position has been filled. See the other vacancies or send your CV for the future.")}</p>
          )}
          {v.intro && <p className="mt-6 max-w-2xl text-pretty leading-relaxed text-slate-600 sm:text-lg">{v.intro}</p>}
          {blocks.map((b) => (
            <section key={b.title} className="mt-8">
              <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{b.title}</h2>
              <ul className="mt-3 max-w-2xl space-y-2">
                {b.items.map((i) => <li key={i} className="relative ps-6 text-pretty leading-relaxed text-slate-700 before:absolute before:start-0 before:top-[0.55em] before:h-2.5 before:w-2.5 before:-skew-x-12 before:rounded-[2px] before:bg-sky">{i}</li>)}
              </ul>
            </section>
          ))}
        </article>

        <aside id="apply" aria-labelledby="apply-h" className="scroll-mt-32 rounded-[32px] bg-white p-6 sm:p-8 lg:sticky lg:top-28 lg:rounded-[40px]">
          <h2 id="apply-h" className="text-balance text-2xl font-bold tracking-tight text-ink">{open ? tr("Откликнуться", "Apply") : tr("Прислать резюме", "Send your CV")}</h2>
          <p className="mb-5 mt-1.5 text-pretty text-[15px] text-slate-600">{tr("Имя, телефон и резюме. Если резюме нет, напишите о себе.", "Your name, phone and CV. No CV? Write a few words about yourself.")}</p>
          <CareersForm vacancy={open ? v.id : undefined} vacancies={open ? [] : others.map((o) => ({ id: o.id, title: o.title, where: officeName(o.office, curLang()) }))} />
        </aside>
      </div>

      <section aria-labelledby="where-h" className="pt-14 sm:pt-20">
        <h2 id="where-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Где работать", "Where you will work")}</h2>
        <ul className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2">
          {offices.map((o) => <OfficeCard key={o.id} o={o} wide={offices.length === 1} />)}
        </ul>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="others-h" className="pt-14 sm:pt-20">
          <h2 id="others-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Другие вакансии", "Other vacancies")}</h2>
          <ul className="mt-6 grid gap-3 sm:gap-4 md:grid-cols-2">
            {others.slice(0, 4).map((o) => (
              <li key={o.id} className="group relative rounded-[28px] only:md:col-span-2 bg-white p-6 transition-shadow duration-200 hover:shadow-[0_24px_48px_-32px_rgb(22_52_87/0.7)]">
                <h3 className="text-xl font-bold leading-snug tracking-tight text-ink"><Link href={R.vacancy(o.slug)} className="after:absolute after:inset-0 after:rounded-[28px] group-hover:text-brand-500">{o.title}</Link></h3>
                <VacancyFacts v={o} className="mt-4" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
