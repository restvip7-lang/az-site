import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import { serviceHref, servicesHere } from "@/lib/services";
import { seoFor, withSeo } from "@/lib/admin/seo";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { ArrowDot } from "@/components/ui";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return withSeo({
    title: { absolute: tr("Услуги AZPO: покупка недвижимости в Турции под ключ | AZPO Estate", "AZPO services: a turnkey property purchase in Turkey | AZPO Estate") },
    description: tr(
      "Услуги AZPO в Турции: ознакомительный тур и онлайн-просмотр, проверка объекта и консультация юриста, ВНЖ и гражданство, сервис после покупки, продажа недвижимости и VIP-трансфер.",
      "AZPO services in Turkey: legal due diligence, residence permits and citizenship through buying property, after-sales service and VIP airport transfers.",
    ),
    alternates: alternates(R.services),
  }, await seoFor(R.services));
}

export default async function Services({ params }: Props) {
  setLang((await params).lang);
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Услуги", "Services"), href: R.services }]} />
      <header className="mb-10 sm:mb-14">
        <p className="eyebrow text-brand-500">{tr("Услуги AZPO", "AZPO services")}</p>
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-bold leading-[1] tracking-[-0.04em] text-ink sm:text-6xl">{isEn() ? <>Support with your purchase <span className="slant">until the keys</span> and beyond</> : <>Сопровождаем сделку <span className="slant">до ключей</span> и после</>}</h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-slate-600">{tr("Собственный юридический офис, отдел послепродажного обслуживания, специалисты по ВНЖ и гражданству и свой автопарк в Алании и Анталии.", "Our own legal office, an after-sales department and residence permit and citizenship specialists in Alanya and Antalya.")}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {servicesHere().map((s, i) => (
          <li key={s.slug} className="reveal">
            <Link href={serviceHref(s.slug, R)} className="group flex h-full flex-col overflow-hidden rounded-[32px] bg-white ring-1 ring-brand-500/8 transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_28px_50px_-28px_rgb(22_52_87/0.55)]">
              <span className="relative block aspect-[16/10] overflow-hidden bg-brand-900">
                <Image src={s.photo} alt="" fill priority={i < 3} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-xs font-bold tabular-nums text-brand-500 backdrop-blur">{String(i + 1).padStart(2, "0")}</span>
              </span>
              <span className="flex flex-1 flex-col p-6 sm:p-7">
                <h2 className="text-balance text-xl font-bold leading-snug tracking-tight text-ink sm:text-2xl">{s.name}</h2>
                <p className="mt-2 flex-1 text-pretty leading-relaxed text-ink/70">{s.short}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-bold text-brand-500">{tr("Подробнее", "Learn more")} <ArrowDot className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
