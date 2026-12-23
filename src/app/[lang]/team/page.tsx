import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getTeam } from "@/lib/team";
import { LEADER_SLUG } from "@/lib/leader";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { isEn, setLang, tr } from "@/lib/lang";
import { JsonLd, SITE_URL } from "@/lib/site";
import { Breadcrumbs } from "@/components/catalog-blocks";
import MemberContacts from "@/components/MemberContacts";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: { absolute: tr("Команда AZPO Estate: эксперты по недвижимости в Турции", "The AZPO Estate team: property experts in Turkey") },
    description: tr("Эксперты по недвижимости, юристы, координаторы и специалисты по сервису AZPO Estate в Алании и Анталии.", "AZPO Estate property experts, lawyers, coordinators and service specialists in Alanya and Antalya."),
    alternates: alternates(R.team),
  };
}

const members = async () => (await getTeam()).map((m) => (isEn() ? { ...m, name: m.nameEn, role: m.roleEn } : m));

const ld = (list: Awaited<ReturnType<typeof members>>) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: tr("Команда AZPO Estate", "The AZPO Estate team"),
  itemListElement: list.map((m, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: {
      "@type": "Person", name: m.name, jobTitle: m.role, image: `${SITE_URL}${m.photo}`, worksFor: { "@id": `${SITE_URL}/#organization` },
      ...(m.langs ? { knowsLanguage: m.langs } : {}),
      ...(m.phone ? { telephone: m.phone.replace(/ /g, "") } : {}),
    },
  })),
});

export default async function Team({ params }: Props) {
  setLang((await params).lang);
  const list = await members();
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Команда", "Team"), href: R.team }]} />
      <JsonLd data={ld(list)} />
      <header className="mb-10 sm:mb-14">
        <p className="eyebrow text-brand-500">{tr("Команда AZPO", "The AZPO team")}</p>
        <h1 className="mt-3 max-w-3xl text-balance text-4xl font-bold leading-[1] tracking-[-0.04em] text-ink sm:text-6xl">{isEn() ? <>AZPO Estate property specialists in <span className="slant">Alanya and Antalya</span></> : <>Специалисты AZPO Estate по недвижимости в <span className="slant">Алании и Анталии</span></>}</h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-slate-600">{tr("Доверие и прозрачность — основа нашего бизнеса. Выбирая AZPO, вы сотрудничаете с командой, которая ставит ваши интересы на первое место.", "Trust and transparency are the basis of our business. When you choose AZPO, you work with a team that puts your interests first.")}</p>
      </header>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {list.map((m, i) => { const { name, role, photo } = m; return (
          <li key={photo} className="reveal group relative">
            <div className={`relative aspect-[4/5] overflow-hidden bg-brand-100 outline-1 -outline-offset-1 outline-ink/5 ${i % 2 ? "rounded-[20px]" : "rounded-[20px]"}`}>
              <Image src={photo} alt={name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px" className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
            </div>
            <h2 className="mt-3 flex items-start gap-2 text-base font-bold leading-tight text-ink">
              {m.leader ? <Link href={R.member(LEADER_SLUG)} className="after:absolute after:inset-0 group-hover:text-brand-500">{name}</Link> : name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{role}</p>
            <MemberContacts m={m} en={isEn()} />
          </li>
        ); })}
      </ul>
    </div>
  );
}
