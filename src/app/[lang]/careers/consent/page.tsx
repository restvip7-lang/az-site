import type { Metadata } from "next";
import { CONSENT_VERSION, KEEP_MONTHS } from "@/lib/careers";
import { CONTACTS } from "@/lib/contacts";
import { alternates } from "@/lib/i18n";
import { CONSENT_FA } from "@/lib/fa/privacy";
import { CONSENT_DE } from "@/lib/de/privacy";
import { curLang, setLang, tr } from "@/lib/lang";
import { R } from "@/lib/routes";
import { Breadcrumbs } from "@/components/catalog-blocks";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return {
    title: tr("Согласие соискателя на обработку персональных данных", "Applicant's consent to personal data processing"),
    alternates: alternates(R.careersConsent),
    robots: { index: false, follow: true },
  };
}

// A document of its own, apart from the privacy policy (152-FZ art. 9). A DRAFT like the policy: the company's lawyer
// checks it and fills in the legal entity. A change of the wording needs a new CONSENT_VERSION (lib/careers.ts).
const RU: [string, string[]][] = [
  ["Кому я даю согласие", ["Компании AZPO Estate (Турция), офисы в Алании и Анталии. Полное наименование юридического лица и регистрационные данные будут указаны здесь."]],
  ["На какие данные", ["Имя и фамилия, номер телефона, адрес электронной почты, текст сообщения и всё, что указано в приложенном резюме, включая фотографию, если она там есть."]],
  ["Для чего", ["Чтобы рассмотреть мой отклик на вакансию или предложить другую подходящую, связаться со мной и договориться о собеседовании. Для рекламы и рассылок эти данные не используются."]],
  ["Что с ними можно делать", ["Собирать, записывать, хранить, просматривать, уточнять, использовать для указанной цели, передавать сотрудникам AZPO Estate, которые занимаются подбором, и удалять. Обработка идёт с помощью сайта и почты компании."]],
  ["Где они находятся и кто их видит", [
    "Отклик и файл хранятся на сервере в России. Открыть их могут только сотрудники с личным доступом, в том числе из офисов в Турции, то есть данные передаются за границу.",
    "Уведомление с контактами приходит ответственным сотрудникам на рабочую почту компании в сервисе Microsoft 365.",
  ]],
  ["Сколько действует согласие", [`${KEEP_MONTHS} месяцев со дня отправки. После этого отклик и файл удаляются с сайта автоматически.`]],
  ["Как отозвать", [`Напишите на ${CONTACTS.email} с просьбой удалить отклик. Мы удалим данные и подтвердим это в ответ.`]],
];
const EN: [string, string[]][] = [
  ["Who I give consent to", ["AZPO Estate (Turkey), with offices in Alanya and Antalya. The full name of the legal entity and its registration details will be given here."]],
  ["Which data", ["My name, phone number, e-mail address, the text of my message and everything I have stated in the attached CV, including a photo if there is one."]],
  ["What for", ["To consider my application or offer another suitable position, to contact me and arrange an interview. The data is not used for advertising or mailings."]],
  ["What may be done with it", ["It may be collected, recorded, stored, viewed, corrected, used for this purpose, passed to the AZPO Estate employees who deal with hiring, and deleted. It is processed through the website and the company's e-mail."]],
  ["Where it is kept and who sees it", [
    "The application and the file are stored on a server in Russia. Only employees with a personal account can open them, including from the offices in Turkey, which means the data is transferred across borders.",
    "A notice with the contacts goes to the employees in charge at the company's e-mail in Microsoft 365.",
  ]],
  ["How long the consent lasts", [`${KEEP_MONTHS} months from the day the form is sent. After that the application and the file are deleted from the site automatically.`]],
  ["How to withdraw it", [`Write to ${CONTACTS.email} and ask us to delete the application. We will delete the data and confirm it in reply.`]],
];

export default async function CareersConsent({ params }: Props) {
  setLang((await params).lang);
  const [y, m, d] = CONSENT_VERSION.split("-");
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6">
      <Breadcrumbs items={[{ name: tr("Главная", "Home"), href: R.home }, { name: tr("Вакансии", "Careers"), href: R.careers }, { name: tr("Согласие", "Consent"), href: R.careersConsent }]} />
      <h1 className="text-balance text-3xl font-bold tracking-tight text-ink sm:text-4xl">{tr("Согласие соискателя на обработку персональных данных", "Applicant's consent to personal data processing")}</h1>
      <p className="mt-4 text-pretty leading-relaxed text-slate-600">{tr("Я даю это согласие, когда ставлю отметку в форме отклика и отправляю её.", "I give this consent when I tick the box in the application form and send it.")}</p>
      {{ ru: RU, en: EN, fa: CONSENT_FA, de: CONSENT_DE }[curLang()].map(([title, text]) => (
        <section key={title} className="mt-8">
          <h2 className="text-xl font-bold text-ink">{title}</h2>
          {text.map((p) => <p key={p} className="mt-3 text-pretty leading-relaxed text-slate-600">{p}</p>)}
        </section>
      ))}
      <p className="mt-10 text-sm text-slate-600">{tr(`Редакция от ${d}.${m}.${y}.`, `Version of ${d}.${m}.${y}.`, { fa: `نسخهٔ ${d}.${m}.${y}.`, de: `Fassung vom ${d}.${m}.${y}.` })}</p>
    </div>
  );
}
