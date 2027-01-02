import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProperties } from "@/lib/api";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { setLang, tr } from "@/lib/lang";
import { LEADER_CONTACTS, LEADER_SLUG, leader } from "@/lib/leader";
import { R } from "@/lib/routes";
import { JsonLd, SITE_URL, absUrl } from "@/lib/site";
import { articlesHere } from "@/lib/admin/articles";
import { ArticleCard } from "@/components/blog";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import LeadForm from "@/components/LeadForm";

// One page per person; for now the head of the company only.
export const revalidate = 600;
export const generateStaticParams = () => [{ slug: LEADER_SLUG }];

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  setLang(lang);
  if (slug !== LEADER_SLUG) return {};
  const l = leader();
  const title = tr(`${l.name} — владелец AZPO Estate`, `${l.name}, owner of AZPO Estate`, { fa: `${l.name}، مالک AZPO Estate`, de: `${l.name}, Inhaber von AZPO Estate` });
  return {
    title: { absolute: title },
    description: l.lead,
    alternates: alternates(R.member(slug)),
    openGraph: { type: "profile", title, description: l.lead, images: [{ url: l.photo, width: 600, height: 600, alt: l.name }] },
  };
}

const FACTS = (total: number) => [
  ["2003", tr("год основания AZPO", "the year AZPO was founded")],
  [`${total}+`, tr("объектов в каталоге", "properties in the catalogue")],
  ["2", tr("офиса: Алания и Анталия", "offices: Alanya and Antalya")],
  [tr("4,7–5,0", "4.7–5.0"), tr("оценка офисов на Google Картах", "office rating on Google Maps")],
];

export default async function Member({ params }: Props) {
  const { lang, slug } = await params;
  setLang(lang);
  if (slug !== LEADER_SLUG) notFound();
  const l = leader();
  const total = (await getAllProperties()).length || 900;
  const posts = (await articlesHere().catch(() => [])).filter((a) => a.cover).slice(0, 3);
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${absUrl(R.member(slug))}#person`,
    name: l.name,
    jobTitle: l.role,
    image: `${SITE_URL}${l.photo}`,
    url: absUrl(R.member(slug)),
    knowsLanguage: l.languages,
    telephone: LEADER_CONTACTS.phoneHref.replace("tel:", ""),
    email: LEADER_CONTACTS.email,
    worksFor: { "@id": `${SITE_URL}/#organization` },
  };

  const direct = [
    { href: LEADER_CONTACTS.whatsapp, icon: "whatsapp" as const, label: tr("Написать руководителю в WhatsApp", "Message the owner on WhatsApp"), external: true },
    { href: LEADER_CONTACTS.telegram, icon: "telegram" as const, label: tr("Написать руководителю в Telegram", "Message the owner on Telegram"), external: true },
    { href: LEADER_CONTACTS.phoneHref, icon: "phone" as const, label: tr("Позвонить руководителю", "Call the owner"), external: false },
    { href: `mailto:${LEADER_CONTACTS.email}`, icon: "mail" as const, label: tr("Написать руководителю на почту", "E-mail the owner"), external: false },
  ];

  return (
    <div className="pb-10">
      <JsonLd data={person} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Команда", "Team"), href: R.team }, { name: l.name, href: R.member(slug) }]} />
      </div>

      {/* ───────────── Intro ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-2 sm:px-6">
        <div className="grid overflow-hidden rounded-[32px] bg-brand-700 text-white sm:rounded-[40px] lg:grid-cols-[1.25fr_1fr]">
          <div className="order-2 flex flex-col justify-center p-6 sm:p-10 lg:order-1 lg:p-14">
            <p className="eyebrow text-sky">{tr("Руководитель компании", "Head of the company")}</p>
            <h1 className="mt-3 text-balance text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{l.name}</h1>
            <p className="mt-2 text-lg font-bold text-white/85">{l.role}</p>
            <p className="mt-5 max-w-xl text-pretty leading-relaxed text-white/80 sm:text-lg">{l.lead}</p>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="text-sm text-white/70">{tr("Говорит на языках:", "Speaks:")}</span>
              {l.languages.map((x) => <span key={x} className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold ring-1 ring-white/20">{x}</span>)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#write" className="btn bg-white text-brand-700 hover:bg-sky hover:text-ink">{tr("Написать руководителю", "Write to the owner")}</a>
              <Link href={R.about} className="btn text-white ring-1 ring-white/40 hover:bg-white/10">{tr("О компании AZPO", "About AZPO")}</Link>
            </div>
          </div>
          <div className="relative order-1 aspect-square lg:order-2 lg:aspect-auto lg:min-h-[520px]">
            <Image src={l.photo} alt={l.name} fill priority sizes="(max-width: 1024px) 100vw, 560px" className="object-cover object-top" />
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-700/60 to-transparent lg:hidden" />
          </div>
        </div>
      </section>

      {/* ───────────── Quote and facts ───────────── */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-stretch">
          <figure className="relative rounded-[32px] bg-white p-6 sm:p-10">
            <svg aria-hidden viewBox="0 0 24 24" width="44" height="44" className="text-sky" fill="currentColor"><path d="M4 18v-5.5C4 8.4 6.2 6 9.5 5.5l.6 1.9C8 8 7.1 9.4 7 11h3v7zm10 0v-5.5c0-4.1 2.2-6.5 5.5-7l.6 1.9C18 8 17.1 9.4 17 11h3v7z" /></svg>
            <blockquote className="mt-3 text-pretty text-xl font-bold leading-snug text-ink sm:text-2xl">{l.quote}</blockquote>
            <figcaption className="mt-5 text-sm text-slate-600"><b className="text-ink">{l.name}</b> · {l.role}</figcaption>
          </figure>
          <dl className="grid grid-cols-2 gap-3">
            {FACTS(total).map(([v, k]) => (
              <div key={k} className="flex flex-col-reverse justify-end rounded-[24px] bg-white p-5">
                <dt className="mt-1 text-[13px] leading-snug text-slate-600">{k}</dt>
                <dd className="text-3xl font-bold tabular-nums text-brand-500">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── About ───────────── */}
      <section aria-labelledby="about-h" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="about-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("О руководителе", "About")}</h2>
          <div className="space-y-4 text-pretty leading-relaxed text-ink/80 sm:text-lg">
            {l.about.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </section>

      {/* ───────────── Principles ───────────── */}
      <section aria-labelledby="principles-h" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <h2 id="principles-h" className="mb-6 text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Принципы работы AZPO", "How AZPO works")}</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {l.principles.map(([t, d], i) => (
            <li key={t} className="rounded-[24px] bg-white p-5 sm:p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-sm font-bold tabular-nums text-brand-500">{i + 1}</span>
              <h3 className="mt-4 text-lg font-bold leading-snug text-ink">{t}</h3>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────────── Articles and video ───────────── */}
      <section aria-labelledby="posts-h" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 id="posts-h" className="text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Статьи и видео", "Articles and video")}</h2>
          <a href={CONTACTS.youtube} target="_blank" rel="noopener" className="btn btn-ghost !py-2.5 text-sm">
            <MessengerIcon name="youtube" size={18} />{tr("YouTube-канал AZPO", "AZPO on YouTube")}
          </a>
        </div>
        {posts.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{posts.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        ) : (
          <p className="text-slate-600">{tr("Материалы появятся здесь в ближайшее время.", "Articles and videos will appear here soon.")} <Link href={R.blog} className="font-bold text-brand-500 underline underline-offset-4">{tr("Блог AZPO", "AZPO blog")}</Link></p>
        )}
      </section>

      {/* ───────────── Write to the owner ───────────── */}
      <section id="write" aria-labelledby="write-h" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-14 sm:px-6 sm:pt-20">
        <div className="grid overflow-hidden rounded-[40px] bg-brand-500 text-white lg:grid-cols-[1.2fr_1fr]">
          <div className="flex gap-5 p-6 sm:p-10">
            <div className="relative hidden h-24 w-24 shrink-0 overflow-hidden rounded-full ring-4 ring-white/20 sm:block">
              <Image src={l.photo} alt="" fill sizes="96px" className="object-cover object-top" />
            </div>
            <div>
              <h2 id="write-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Написать руководителю", "Write to the owner")}</h2>
              <p className="mt-3 max-w-lg text-pretty text-white/80">{tr(`Вопрос, предложение или замечание по работе компании? Пишите ${l.name.split(" ")[0]}у напрямую или оставьте сообщение в форме.`, `A question, a proposal or a comment about the company's work? Write to ${l.name.split(" ")[0]} directly or leave a message in the form.`, { fa: `پرسش، پیشنهاد یا نظری دربارهٔ کار شرکت دارید؟ مستقیماً به ${l.name.split(" ")[0]} پیام دهید یا پیام خود را در فرم بنویسید.`, de: `Haben Sie eine Frage, einen Vorschlag oder eine Anmerkung zur Arbeit des Unternehmens? Schreiben Sie ${l.name.split(" ")[0]} direkt oder hinterlassen Sie eine Nachricht im Formular.` })}</p>
              <ul className="mt-6 flex flex-wrap gap-3">
                {direct.map((c) => (
                  <li key={c.icon}>
                    <a href={c.href} {...(c.external ? { target: "_blank", rel: "noopener" } : {})} aria-label={c.label} title={c.label}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-500 shadow-[0_1px_4px_rgb(0_0_0/0.2)] transition-colors duration-150 hover:bg-sky hover:text-white">
                      <MessengerIcon name={c.icon} size={20} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="bg-brand-700/40 p-6 sm:p-10"><LeadForm form="leader" dark context={tr("Обращение к руководителю", "Message to the owner")} messengers={LEADER_CONTACTS} /></div>
        </div>
      </section>
    </div>
  );
}
