import type { Metadata } from "next";
import { REVIEWS } from "@/lib/content";
import { CONTACTS, RATINGS, VIDEO_REVIEWS } from "@/lib/contacts";
import { MessengerIcon } from "@/components/icons";
import { plural } from "@/lib/format";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { setLang, tr, locale } from "@/lib/lang";
import LeadForm from "@/components/LeadForm";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { mark } from "@/components/ui";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: { absolute: tr("Отзывы клиентов AZPO Estate о покупке недвижимости в Турции", "AZPO Estate client reviews on buying property in Turkey") },
    description: tr("Отзывы покупателей недвижимости в Турции о работе AZPO Estate: подбор объекта, сделка, ВНЖ и сервис после покупки.", "Reviews from property buyers in Turkey about AZPO Estate: choosing a property, the deal, residence permits and after-sales service."),
    alternates: alternates(R.reviews),
  };
}

// No Review / AggregateRating markup: these are reviews of the company published by the company itself
// ("self-serving reviews"), which Google does not show as stars and treats as against its guidelines.
// The reviews stay on the page as plain text.

export default async function Reviews({ params }: Props) {
  setLang((await params).lang);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Отзывы", "Reviews"), href: R.reviews }]} />
      <header className="mb-10 sm:mb-14">
        <p className="eyebrow text-brand-500">{tr("Нам доверяют", "Clients trust us")}</p>
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-bold leading-[1] tracking-[-0.04em] text-ink sm:text-6xl">{mark(tr("Отзывы клиентов об *AZPO Estate*", "Client reviews of *AZPO Estate*"))}</h1>
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {RATINGS.map((r) => (
            <li key={r.id}>
              <a href={r.url} target="_blank" rel="noopener" className="group flex h-full items-center gap-4 rounded-[22px] bg-white p-4 ring-1 ring-line transition-shadow hover:shadow-[0_12px_30px_-18px_rgb(22_52_87/0.6)]">
                <span className="text-3xl font-bold tabular-nums text-ink">{r.value.toLocaleString(locale(), { minimumFractionDigits: 1 })}</span>
                <span className="min-w-0">
                  <span className="block text-sm tracking-widest text-[#f5b301]" aria-hidden>★★★★★</span>
                  <span className="block text-sm font-bold text-ink">{tr(`${r.src} Карты, ${r.city}`, `${r.srcEn} Maps, ${r.cityEn}`, { fa: `${tr("", `${r.srcEn} Maps`, { fa: `نقشهٔ ${r.srcEn}`, de: `${r.srcEn} Maps` })}، ${tr(r.city, r.cityEn)}`, de: `${r.srcEn} Maps, ${r.cityEn}` })}</span>
                  <span className="block text-xs text-muted-ink">{r.reviews ? tr(`${r.count} ${plural(r.count, ["отзыв", "отзыва", "отзывов"])}`, `${r.count} reviews`, { fa: `${r.count} نظر`, de: `${r.count} Rezensionen` }) : tr(`${r.count} ${plural(r.count, ["оценка", "оценки", "оценок"])}`, `${r.count} ratings`, { fa: `${r.count} امتیاز`, de: `${r.count} Bewertungen` })}</span>
                </span>
                <span aria-hidden className="ms-auto text-brand-500 transition-transform rtl:-scale-x-100 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">→</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-ink">{tr("Оценки на картах на 21 декабря 2026 года.", "Map ratings as of 21 December 2026.")}</p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2">
        {REVIEWS.map((r, i) => (
          <li key={r.name} className="reveal">
            <figure className={`relative h-full overflow-hidden bg-white p-7 sm:p-9 ${i % 2 ? "rounded-[40px]" : "rounded-[40px]"}`}>
              <span aria-hidden className="absolute -end-2 -top-10 select-none text-[11rem] font-bold leading-none text-sky/25">”</span>
              <div className="text-lg tracking-widest text-[#f5b301]" role="img" aria-label={tr(`Оценка ${r.rating} из 5`, `Rated ${r.rating} out of 5`, { fa: `امتیاز ${r.rating} از 5`, de: `Bewertung: ${r.rating} von 5` })}>{"★".repeat(r.rating)}</div>
              <blockquote className="relative mt-4 text-pretty text-lg leading-relaxed text-ink/85">{tr(r.text, r.textEn)}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 font-bold text-ink">
                {tr(r.name, r.nameEn)}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <section aria-labelledby="rv-video-h" className="mt-16">
        <h2 id="rv-video-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Видеоотзывы", "Video reviews")}</h2>
        <p className="mt-2 text-slate-600">{tr("Клиенты рассказывают о покупке на канале AZPO в YouTube.", "Clients talk about their purchase on the AZPO YouTube channel.")}</p>
        <ul className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {VIDEO_REVIEWS.map((id, i) => (
            <li key={id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener" aria-label={tr(`Видеоотзыв ${i + 1} на YouTube`, `Video review ${i + 1} on YouTube`, { fa: `نظر ویدیویی ${i + 1} در یوتیوب`, de: `Kundenstimme im Video ${i + 1} auf YouTube` })} className="group relative block aspect-video overflow-hidden rounded-[22px] bg-brand-900">
                {/* eslint-disable-next-line @next/next/no-img-element -- YouTube preview, not worth the image optimiser */}
                <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover opacity-90 transition-[transform,opacity] duration-500 group-hover:scale-105 group-hover:opacity-100" />
                <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#ff0000] shadow-lg transition-transform group-hover:scale-110"><MessengerIcon name="youtube" size={26} /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href={CONTACTS.youtube} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 font-bold text-brand-500">{tr("Все видео на канале AZPO", "All videos on the AZPO channel")} →</a>
      </section>

      <section aria-labelledby="rv-form-h" className="mt-16 grid overflow-hidden rounded-[40px] bg-brand-500 text-white lg:grid-cols-[1.2fr_1fr]">
        <div className="hatch-light p-6 sm:p-10">
          <h2 id="rv-form-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Станьте следующим довольным клиентом", "Become our next happy client")}</h2>
          <p className="mt-3 max-w-lg text-pretty text-white/80">{tr("Расскажите о задаче: специалист AZPO пришлёт подборку и ответит на вопросы о покупке.", "Tell us what you need: an AZPO specialist will send you a selection and answer your questions about buying.")}</p>
        </div>
        <div className="bg-brand-700/40 p-6 sm:p-10"><LeadForm form="reviews" dark context="отзывы" /></div>
      </section>
    </div>
  );
}
