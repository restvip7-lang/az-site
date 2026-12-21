import type { Metadata } from "next";
import { REVIEWS } from "@/lib/content";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import LeadForm from "@/components/LeadForm";
import { Breadcrumbs } from "@/components/catalog-blocks";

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
const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;

export default async function Reviews({ params }: Props) {
  setLang((await params).lang);
  const en = isEn();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Отзывы", "Reviews"), href: R.reviews }]} />
      <header className="mb-10 sm:mb-14">
        <p className="eyebrow text-brand-500">{tr("Отзывы клиентов", "Client reviews")}</p>
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-bold leading-[1] tracking-[-0.04em] text-ink sm:text-6xl">{en ? <>Clients <span className="slant">trust</span> us</> : <>Нам <span className="slant">доверяют</span></>}</h1>
        <p className="mt-5 flex items-center gap-3 text-lg text-slate-600">
          <span className="text-2xl font-bold tabular-nums text-ink">{avg.toFixed(1)}</span>
          <span className="tracking-widest text-[#f5b301]" role="img" aria-label={tr(`Средняя оценка ${avg.toFixed(1)} из 5`, `Average rating ${avg.toFixed(1)} out of 5`)}>★★★★★</span>
          <span>{tr("оценка в отзывах на сайте", "rating in the reviews on this site")}</span>
        </p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-slate-600">
          {tr("AZPO на Google Картах:", "AZPO on Google Maps:")}
          {CONTACTS.offices.map((o) => (
            <a key={o.id} href={o.map} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-bold text-brand-500 underline decoration-brand-500/30 decoration-2 underline-offset-4 hover:decoration-brand-500">
              {en ? o.cityEn : o.city}
            </a>
          ))}
        </p>
      </header>

      <ul className="grid gap-5 sm:grid-cols-2">
        {REVIEWS.map((r, i) => (
          <li key={r.name} className="reveal">
            <figure className={`relative h-full overflow-hidden bg-white p-7 sm:p-9 ${i % 2 ? "rounded-[40px]" : "rounded-[40px]"}`}>
              <span aria-hidden className="absolute -right-2 -top-10 select-none text-[11rem] font-bold leading-none text-sky/25">”</span>
              <div className="text-lg tracking-widest text-[#f5b301]" role="img" aria-label={tr(`Оценка ${r.rating} из 5`, `Rated ${r.rating} out of 5`)}>{"★".repeat(r.rating)}</div>
              <blockquote className="relative mt-4 text-pretty text-lg leading-relaxed text-ink/85">{en ? r.textEn : r.text}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 font-bold text-ink">
                {en ? r.nameEn : r.name}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      <section aria-labelledby="rv-form-h" className="mt-16 grid overflow-hidden rounded-[40px] bg-brand-500 text-white lg:grid-cols-[1.2fr_1fr]">
        <div className="hatch-light p-6 sm:p-10">
          <h2 id="rv-form-h" className="text-balance text-2xl font-bold tracking-tight sm:text-4xl">{tr("Станьте следующим довольным клиентом", "Become our next happy client")}</h2>
          <p className="mt-3 max-w-lg text-pretty text-white/80">{tr("Расскажите о задаче: специалист AZPO пришлёт подборку и ответит на вопросы о покупке.", "Tell us what you need: an AZPO specialist will send you a selection and answer your questions about buying.")}</p>
        </div>
        <div className="bg-brand-700/40 p-6 sm:p-10"><LeadForm dark context="отзывы" /></div>
      </section>
    </div>
  );
}
