import type { Metadata } from "next";
import LeadForm from "@/components/LeadForm";
import Offices from "@/components/Offices";
import { Breadcrumbs } from "@/components/catalog-blocks";
import { MessengerIcon } from "@/components/icons";
import { CONTACTS, FA_LINE, lineOf } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { R } from "@/lib/routes";
import { curLang, setLang, topicHere, tr } from "@/lib/lang";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: tr("Офисы в Алании и Анталии: адреса, телефоны, карта", "Offices in Alanya and Antalya: addresses, phones, map"),
    description: tr("Офисы AZPO Estate в Алании и Анталии. Телефон, WhatsApp, Telegram и адреса.", "AZPO Estate offices in Alanya and Antalya. Phone, WhatsApp, Telegram and addresses."),
    alternates: alternates(R.contacts),
  };
}

export default async function Contacts({ params }: Props) {
  setLang((await params).lang);
  const ways: { href: string; label: string; value: string; icon: "phone" | "whatsapp" | "telegram" | "mail"; tone: string; external?: boolean }[] = [
    { href: lineOf(curLang()).phoneHref, label: tr("Позвонить", "Call"), value: lineOf(curLang()).phone, icon: "phone", tone: "bg-brand-500" },
    { href: lineOf(curLang()).whatsapp, label: tr("WhatsApp", "WhatsApp"), value: tr("Написать в чат", "Open the chat"), icon: "whatsapp", tone: "bg-[#25d366]", external: true },
    { href: CONTACTS.telegram, label: tr("Telegram", "Telegram"), value: "@AZPOproperties", icon: "telegram", tone: "bg-[#229ed9]", external: true },
    { href: `mailto:${CONTACTS.email}`, label: tr("Почта", "Email"), value: CONTACTS.email, icon: "mail", tone: "bg-sky" },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Контакты", "Contacts"), href: R.contacts }]} />

      <section className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <div className="rounded-[32px] bg-white p-6 sm:p-10 lg:rounded-[40px]">
          <p className="eyebrow text-brand-500/90">{tr("Контакты", "Contacts")}</p>
          <h1 className="mt-2 text-balance text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">{tr("Офисы AZPO Estate в Алании и Анталии", "AZPO Estate offices in Alanya and Antalya")}</h1>
          <p className="mt-4 max-w-lg text-pretty leading-relaxed text-slate-600">{tr("Два офиса на побережье: Алания и Анталия. Отвечаем по телефону, в WhatsApp и Telegram, а встретиться можно в любом из офисов.", "Two offices on the coast, in Alanya and Antalya. We answer by phone, WhatsApp and Telegram, and you can meet us at either office.")}</p>
          {curLang() === "fa" && <p className="mt-4 max-w-lg text-pretty font-bold leading-relaxed text-ink">{`کارشناس فارسی‌زبان ما ${FA_LINE.name} است. به فارسی، ترکی و انگلیسی به شما پاسخ می‌دهد.`}</p>}
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {ways.map((w) => (
              <li key={w.label}>
                <a href={w.href} {...(w.external ? { target: "_blank", rel: "noopener" } : {})} className="group flex h-full items-center gap-4 rounded-[22px] border border-line p-4 transition-colors hover:border-brand-500">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${w.tone}`}><MessengerIcon name={w.icon} size={22} /></span>
                  <span className="min-w-0">
                    <span className="block text-[13px] font-bold text-slate-600">{w.label}</span>
                    <span className="block truncate text-[17px] font-bold tabular-nums text-ink group-hover:text-brand-500">{w.icon === "phone" ? <span dir="ltr">{w.value}</span> : w.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[32px] bg-brand-500 p-6 text-white sm:p-10 lg:rounded-[40px]">
          <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{tr("Оставьте заявку", "Leave a request")}</h2>
          <p className="mt-3 text-pretty text-white/80">{tr("Эксперт AZPO свяжется с вами в WhatsApp, Telegram или по телефону, как вам удобнее.", "An AZPO expert will contact you by WhatsApp, Telegram or phone, whichever you prefer.")}</p>
          <div className="mt-6"><LeadForm form="contacts" dark context={topicHere(() => tr("Контакты", "Contacts"))} /></div>
        </div>
      </section>

      <section id="offices" aria-labelledby="offices-h" className="scroll-mt-10 pt-14 sm:pt-20">
        <h2 id="offices-h" className="mb-5 text-balance text-2xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Наши офисы", "Our offices")}</h2>
        <Offices />
      </section>
    </div>
  );
}
