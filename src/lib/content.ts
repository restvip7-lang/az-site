// Company content shared by several pages: team, client reviews, list of services.
// Team and reviews are taken from azpo.ru as they are (English versions translated here); they move to the admin in phase 2.
import { trIn, type Lang } from "./lang";
import type { Office } from "./offices";

export interface Member { name: string; role: string; photo: string; nameEn: string; roleEn: string; langs?: string[]; phone?: string }

/** Languages a team member can be marked with in the admin, by ISO 639-1 code: [Russian, English]. */
export const LANG_NAMES: Record<string, [string, string]> = {
  ru: ["русский", "Russian"], en: ["английский", "English"], tr: ["турецкий", "Turkish"], uk: ["украинский", "Ukrainian"],
  kk: ["казахский", "Kazakh"], uz: ["узбекский", "Uzbek"], az: ["азербайджанский", "Azerbaijani"], ce: ["чеченский", "Chechen"],
  de: ["немецкий", "German"], fr: ["французский", "French"], ar: ["арабский", "Arabic"], fa: ["персидский", "Persian"],
};
/** "Русский, турецкий" / "Russian, Turkish". */
export const langList = (m: Member, lang: Lang) => {
  const s = (m.langs ?? []).filter((l) => LANG_NAMES[l]).map((l) => trIn(lang, ...LANG_NAMES[l])).join(lang === "fa" ? "، " : ", ");
  return s && s[0].toUpperCase() + s.slice(1);
};
export const waHref = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

// Languages and work WhatsApp of the team (from Anuar, 22 and 28.12.2026), by photo slug.
// The team below is the starting list of the admin's «Команда на сайте» (DB step 24) and the site's fallback without a database.
const CONTACT: Record<string, Pick<Member, "langs" | "phone">> = {
  "nataliya-yudakova": { langs: ["ru"], phone: "+90 539 594 31 49" },
  "elena-miroshnik": { langs: ["ru", "tr"], phone: "+90 532 391 16 58" },
  "bahtiyar-akif": { langs: ["ru", "tr", "en"], phone: "+90 538 011 62 85" },
  "hayri-yildirim": { langs: ["tr"], phone: "+90 538 011 63 26" },
  muslim: { langs: ["ru", "tr", "ce", "en"], phone: "+90 539 617 51 55" },
  "magomed-ozdomirov": { langs: ["ru", "tr", "ce"] },
  "abdullah-dursun": { langs: ["ru", "tr"] },
};

// Whose office page each person is on (from Anuar, 28.12.2026), by photo slug; edited later in the admin.
const OFFICE_OF: Record<string, Office | "both"> = {
  resul: "both", "nataliya-yudakova": "alanya", "elena-miroshnik": "alanya", "hayri-yildirim": "alanya", umut: "alanya", "cafer-duran": "alanya", sule: "alanya", "andrey-kasimov": "alanya",
  "bahtiyar-akif": "antalya", muslim: "antalya", "abdullah-dursun": "antalya", "magomed-ozdomirov": "antalya", "grigory-lazarev": "antalya",
};

export const TEAM: Member[] = [
  ["Расул Чечен", "Владелец компании", "resul", "Resul Çeçen", "Company owner"],
  ["Шуле Гюнал", "Бухгалтер", "sule", "Şule Günal", "Accountant"],
  ["Наталия Юдакова", "Эксперт по недвижимости", "nataliya-yudakova", "Nataliya Yudakova", "Property expert"],
  ["Хайри Йылдырым", "Директор Аланийского офиса", "hayri-yildirim", "Hayri Yıldırım", "Director of the Alanya office"],
  ["Умут Гюнал", "Координатор объектов", "umut", "Umut Günal", "Property coordinator"],
  ["Елена Мирошник", "Эксперт по недвижимости", "elena-miroshnik", "Elena Miroshnik", "Property expert"],
  ["Джафер Дуран", "Специалист по послепродажному обслуживанию", "cafer-duran", "Cafer Duran", "After-sales specialist"],
  ["Андрей Касимов", "Видеооператор", "andrey-kasimov", "Andrey Kasimov", "Videographer"],
  ["Абдулла Дурсун", "Послепродажный сервис", "abdullah-dursun", "Abdullah Dursun", "After-sales service"],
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

/** Who the starting list shows on the home page, and the property experts of the consultation form (as on azpo.ru). */
export const HOME_SLUGS = ["resul", "hayri-yildirim", "muslim", "bahtiyar-akif", "nataliya-yudakova", "elena-miroshnik", "grigory-lazarev"];
export const FORM_SLUGS = ["nataliya-yudakova", "elena-miroshnik", "grigory-lazarev", "bahtiyar-akif"];
export const LEADER_PHOTO_SLUG = "resul";

/** A row of the team table (without its id). */
export interface TeamSeed {
  name: string; name_en: string; role: string; role_en: string; photo: string; langs: string[]; phone: string | null;
  sort: number; on_site: boolean; on_home: boolean; in_form: boolean; leader: boolean;
}
/** The office of a person of the starting list, by their photo. */
export const seedOffice = (photo: string): Office | "both" | "" => OFFICE_OF[slugOf(photo)] ?? "";
const slugOf = (photo: string) => photo.split("/").pop()?.replace(/\.webp$/, "") ?? "";
/** The starting list as table rows: the seed of DB step 24 and the site's fallback. */
export const teamSeed = (): TeamSeed[] => TEAM.map((m, i) => ({
  name: m.name, name_en: m.nameEn, role: m.role, role_en: m.roleEn, photo: m.photo, langs: m.langs ?? [], phone: m.phone ?? null,
  sort: i + 1, on_site: true, on_home: HOME_SLUGS.includes(slugOf(m.photo)), in_form: FORM_SLUGS.includes(slugOf(m.photo)),
  leader: slugOf(m.photo) === LEADER_PHOTO_SLUG,
}));
