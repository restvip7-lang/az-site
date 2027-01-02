import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { faqTopics } from "@/lib/faq";
import { NOT_EN, alternates } from "@/lib/i18n";
import { curLang, isEn, setLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import { JsonLd } from "@/lib/site";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { Breadcrumbs, FaqList, faqLd } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import { ArrowDot, mark } from "@/components/ui";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  if (isEn()) return {};
  return withSeo(
    {
      title: { absolute: `${tr("Вопросы и ответы о покупке недвижимости в Турции", "Questions and answers about buying property in Turkey")} | AZPO Estate` },
      description: tr("Ответы AZPO на частые вопросы: покупка и проверка объекта, расходы и налоги, ВНЖ и гражданство, рассрочка, просмотр объектов, сервис после покупки и трансфер.", "AZPO answers common questions: buying and checking a property, costs and taxes, residence permit and citizenship, instalments, viewings, after-sales service and transfer."),
      alternates: alternates(R.faq, NOT_EN),
    },
    await seoFor(R.faq),
  );
}

export default async function FaqPage({ params }: Props) {
  setLang((await params).lang);
  if (isEn()) notFound();
  const topics = faqTopics().filter((t) => t.items.length);
  return (
    <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-5 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Вопросы и ответы", "Questions and answers"), href: R.faq }]} />
      <JsonLd data={faqLd(topics.flatMap((t) => t.items))} />

      <header className="mb-8 sm:mb-12">
        <p className="eyebrow text-brand-500">{tr("Вопросы и ответы", "Questions and answers")}</p>
        <h1 className="mt-3 max-w-4xl text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">
          {mark(tr("Частые вопросы о покупке *недвижимости в Турции*", "Common questions about buying *property in Turkey*"))}
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-ink/70">{tr("Собрали ответы юристов и экспертов AZPO по темам. Требования в Турции меняются, поэтому детали для вашего случая уточняйте у специалиста.", "Answers of AZPO lawyers and experts by topic. Requirements in Turkey change, so check the details of your case with a specialist.")}</p>
        <nav aria-label={tr("Темы", "Topics")} className="mt-8 flex flex-wrap gap-2">
          {topics.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink ring-1 ring-brand-500/10 transition-[color,box-shadow] duration-200 hover:text-brand-500 hover:ring-brand-500/40">
              {t.name}
              <span className="rounded-full bg-sand px-2 py-0.5 text-xs tabular-nums text-brand-500">{t.items.length}</span>
            </a>
          ))}
        </nav>
      </header>

      <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="grid gap-12 sm:gap-16">
          {topics.map((t) => (
            <section key={t.id} id={t.id} aria-labelledby={`${t.id}-h`} className="scroll-mt-28">
              <h2 id={`${t.id}-h`} className="mb-5 text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">{t.name}</h2>
              <FaqList items={t.items} />
              <Link href={t.more[1]} className="group mt-4 inline-flex items-center gap-2 font-bold text-brand-500">
                {t.more[0]}
                <ArrowDot className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </Link>
            </section>
          ))}
        </div>
        <aside className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:p-8 lg:sticky lg:top-28">
          <div aria-hidden className="absolute -end-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
          <p className="text-xl font-bold">{tr("Не нашли ответ?", "No answer here?")}</p>
          <p className="mt-2 text-pretty text-white/80">{tr("Задайте вопрос в мессенджере: эксперт или юрист AZPO ответит.", "Ask in a messenger: an AZPO expert or lawyer will answer.")}</p>
          <div className="mt-6 grid gap-2.5">
            <a href={lineOf(curLang()).whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />{tr("WhatsApp", "WhatsApp")}</a>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />{tr("Telegram", "Telegram")}</a>
            <a href={lineOf(curLang()).phoneHref} className="btn justify-start bg-white/10 tabular-nums text-white ring-1 ring-white/25 hover:bg-white/15"><MessengerIcon name="phone" size={18} /><span dir="ltr">{lineOf(curLang()).phone}</span></a>
          </div>
        </aside>
      </div>

      <p className="mt-12 text-xs text-slate-500">{tr("Ответы — общая информация и не заменяют консультацию по вашей ситуации.", "The answers are general information and do not replace advice on your situation.")}</p>
    </div>
  );
}
