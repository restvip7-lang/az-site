// Company content shared by several pages: team, client reviews, list of services.
// Team and reviews are taken from azpo.ru as they are (English versions translated here); they move to the admin in phase 2.

export type SpokenLang = "ru" | "tr" | "en" | "ce";
export interface Member { name: string; role: string; photo: string; nameEn: string; roleEn: string; langs?: SpokenLang[]; phone?: string }

const LANG_NAMES: Record<SpokenLang, [string, string]> = { ru: ["русский", "Russian"], tr: ["турецкий", "Turkish"], en: ["английский", "English"], ce: ["чеченский", "Chechen"] };
/** "Русский, турецкий" / "Russian, Turkish". */
export const langList = (m: Member, en: boolean) => {
  const s = (m.langs ?? []).map((l) => LANG_NAMES[l][en ? 1 : 0]).join(", ");
  return s && s[0].toUpperCase() + s.slice(1);
};
export const waHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

// Languages and work WhatsApp of the sales team (from Anuar, 22.12.2026), by photo slug.
const CONTACT: Record<string, Pick<Member, "langs" | "phone">> = {
  "nataliya-yudakova": { langs: ["ru"], phone: "+90 539 594 31 49" },
  "elena-gecher": { langs: ["ru", "tr"], phone: "+90 532 391 16 58" },
  "bahtiyar-akif": { langs: ["ru", "tr"], phone: "+90 538 011 62 85" },
  "hayri-yildirim": { langs: ["tr"], phone: "+90 538 011 63 26" },
  muslim: { langs: ["ru", "tr", "ce"], phone: "+90 539 617 51 55" },
};

export const TEAM: Member[] = [
  ["Расул Чечен", "Владелец компании", "resul", "Resul Çeçen", "Company owner"],
  ["Шуле Гюнал", "Бухгалтер", "sule", "Şule Günal", "Accountant"],
  ["Наталия Юдакова", "Эксперт по недвижимости", "nataliya-yudakova", "Nataliya Yudakova", "Property expert"],
  ["Хайри Йылдырым", "Директор Аланийского офиса", "hayri-yildirim", "Hayri Yıldırım", "Director of the Alanya office"],
  ["Умут Гюнал", "Координатор объектов", "umut", "Umut Günal", "Property coordinator"],
  ["Елена Гечер", "Эксперт по недвижимости", "elena-gecher", "Elena Geçer", "Property expert"],
  ["Джафер Дуран", "Специалист по послепродажному обслуживанию", "cafer-duran", "Cafer Duran", "After-sales specialist"],
  ["Андрей Касимов", "Видеооператор", "andrey-kasimov", "Andrey Kasimov", "Videographer"],
  ["Абдулла Дурсун", "Водитель", "abdullah-dursun", "Abdullah Dursun", "Driver"],
  ["Бахтияр Акиф", "Руководитель отдела продаж в Анталии", "bahtiyar-akif", "Bahtiyar Akif", "Head of sales in Antalya"],
  ["Григорий Лазарев", "Эксперт по недвижимости", "grigory-lazarev", "Grigory Lazarev", "Property expert"],
  ["Муслим Шаруддин", "Директор офиса в Анталии", "muslim", "Muslim Sharuddin", "Director of the Antalya office"],
  ["Магомед Оздомиров", "Экономист", "magomed-ozdomirov", "Magomed Ozdomirov", "Economist"],
  ["Эмре Айдын", "Координатор объектов", "ogu", "Emre Aydın", "Property coordinator"],
  ["Огузхан Каймакчы", "Координатор объектов", "empty", "Oğuzhan Kaymakçı", "Property coordinator"],
  ["Иса Той", "Бухгалтер", "isa", "İsa Toy", "Accountant"],
].map(([name, role, photo, nameEn, roleEn]) => ({ name, role, photo: `/img/about/team/${photo}.webp`, nameEn, roleEn, ...CONTACT[photo] }));

export interface Review { name: string; text: string; rating: number; nameEn: string; textEn: string }

/** Client reviews published on azpo.ru. */
export const REVIEWS: Review[] = [
  { nameEn: "Sergey Algin", textEn: "I bought property through AZPO in 2022. The company impressed me with how well every step was organised, and it is still there for me with any questions that come up.", name: "Сергей Альгин", rating: 5, text: "Покупал недвижимость через AZPO в 2022 году. Компания порадовала хорошей организацией всех процессов и сейчас не дистанцировалась от текущих вопросов." },
  { nameEn: "Olga Pikina", textEn: "We are very impressed with AZPO! We started out with several firms, but nobody else has such a professional approach.", name: "Ольга Пикина", rating: 5, text: "Очень впечатлены работой компании AZPO! Начинали сотрудничать с несколькими фирмами, но такого профессионального подхода ни у кого нет." },
  { nameEn: "Isaev", textEn: "Everything was legal, thorough and honest. It was a pleasure to work with the company: whenever we had questions, its people answered right away.", name: "Исаев", rating: 5, text: "Всё законно, качественно и честно. С компанией было приятно сотрудничать: если возникали вопросы, представители сразу же отвечали." },
  { nameEn: "Anna Artemova", textEn: "We finally got our residence permit in Istanbul. The company kept its word and didn't drag out the timeline.", name: "Анна Артёмова", rating: 5, text: "Получили наконец-то вид на жительство в Стамбуле. Компания не обманула и по срокам не затянула." },
];

/** Property experts shown in the consultation form of the catalogue and property pages (as on azpo.ru). */
export function experts(en: boolean) {
  const ids = ["nataliya-yudakova", "elena-gecher", "grigory-lazarev", "bahtiyar-akif"];
  return ids
    .map((id) => TEAM.find((m) => m.photo.endsWith(`/${id}.webp`)))
    .filter((m): m is Member => Boolean(m))
    .map((m) => ({ name: en ? m.nameEn : m.name, role: en ? m.roleEn : m.role, photo: m.photo, langs: langList(m, en) }));
}
