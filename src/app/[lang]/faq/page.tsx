import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONTACTS } from "@/lib/contacts";
import { faqTopics } from "@/lib/faq";
import { alternates } from "@/lib/i18n";
import { isEn, setLang } from "@/lib/lang";
import { R } from "@/lib/routes";
import { JsonLd } from "@/lib/site";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { Breadcrumbs, FaqList, faqLd } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import { ArrowDot } from "@/components/ui";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  if (isEn()) return {};
  return withSeo(
    {
      title: { absolute: "Вопросы и ответы о покупке недвижимости в Турции | AZPO Estate" },
      description: "Ответы AZPO на частые вопросы: покупка и проверка объекта, расходы и налоги, ВНЖ и гражданство, рассрочка, просмотр объектов, сервис после покупки и трансфер.",
      alternates: alternates(R.faq, ["ru"]),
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
      <Breadcrumbs items={[{ name: "Главная", href: R.home }, { name: "Вопросы и ответы", href: R.faq }]} />
      <JsonLd data={faqLd(topics.flatMap((t) => t.items))} />

      <header className="mb-8 sm:mb-12">
        <p className="eyebrow text-brand-500">Вопросы и ответы</p>
        <h1 className="mt-3 max-w-4xl text-balance text-4xl font-bold leading-[1.02] tracking-[-0.035em] text-ink sm:text-6xl">
          Частые вопросы о покупке <span className="slant">недвижимости в Турции</span>
        </h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-ink/70">Собрали ответы юристов и экспертов AZPO по темам. Требования в Турции меняются, поэтому детали для вашего случая уточняйте у специалиста.</p>
        <nav aria-label="Темы" className="mt-8 flex flex-wrap gap-2">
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
                <ArrowDot className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </section>
          ))}
        </div>
        <aside className="relative isolate overflow-hidden rounded-[32px] bg-brand-700 p-6 text-white sm:p-8 lg:sticky lg:top-28">
          <div aria-hidden className="absolute -right-20 -top-20 -z-10 h-56 w-56 rounded-full bg-sky/25 blur-3xl" />
          <p className="text-xl font-bold">Не нашли ответ?</p>
          <p className="mt-2 text-pretty text-white/80">Задайте вопрос в мессенджере: эксперт или юрист AZPO ответит.</p>
          <div className="mt-6 grid gap-2.5">
            <a href={CONTACTS.whatsapp} target="_blank" rel="noopener" className="btn justify-start bg-[#25d366] text-white hover:brightness-105"><MessengerIcon name="whatsapp" size={18} />WhatsApp</a>
            <a href={CONTACTS.telegram} target="_blank" rel="noopener" className="btn justify-start bg-[#2aabee] text-white hover:brightness-105"><MessengerIcon name="telegram" size={18} />Telegram</a>
            <a href={CONTACTS.phoneHref} className="btn justify-start bg-white/10 tabular-nums text-white ring-1 ring-white/25 hover:bg-white/15"><MessengerIcon name="phone" size={18} />{CONTACTS.phone}</a>
          </div>
        </aside>
      </div>

      <p className="mt-12 text-xs text-slate-500">Ответы — общая информация и черновик для демо, требуют проверки юристами AZPO.</p>
    </div>
  );
}
