// Company content shared by several pages: team, client reviews, list of services.
// Team and reviews are taken from azpo.ru as they are (English versions translated here); they move to the admin in phase 2.

export interface Member { name: string; role: string; photo: string; nameEn: string; roleEn: string }

export const TEAM: Member[] = [
  ["Расул Чечен", "Владелец компании", "resul", "Resul Çeçen", "Company owner"],
  ["Шуле Гюнал", "Бухгалтер", "sule", "Şule Günal", "Accountant"],
  ["Наталия Юдакова", "Эксперт по недвижимости", "nataliya-yudakova", "Nataliya Yudakova", "Property expert"],
  ["Хайри Йылдырым", "Директор Аланийского офиса", "hayri-yildirim", "Hayri Yıldırım", "Director of the Alanya office"],
  ["Ирина Кулагина", "Отдел социальных сетей", "irina-kulagina", "Irina Kulagina", "Social media department"],
  ["Рамазан Илькджан Шенсой", "Бухгалтер", "ramazan", "Ramazan İlkcan Şensoy", "Accountant"],
  ["Умут Гюнал", "Координатор объектов", "umut", "Umut Günal", "Property coordinator"],
  ["Хюсейн Джанданай", "Координатор объектов", "hcanada", "Hüseyin Candanay", "Property coordinator"],
  ["Елена Гечер", "Эксперт по недвижимости", "elena-gecher", "Elena Geçer", "Property expert"],
  ["Мехмет Наструла", "Водитель", "mehmet-nastrulla", "Mehmet Nastrulla", "Driver"],
  ["Эрхан Гюнал", "Менеджер по логистике", "erhan-gunal", "Erhan Günal", "Logistics manager"],
  ["Джафер Дуран", "Специалист по послепродажному обслуживанию", "cafer-duran", "Cafer Duran", "After-sales specialist"],
  ["Андрей Касимов", "Видеооператор", "andrey-kasimov", "Andrey Kasimov", "Videographer"],
  ["Асель Усманова", "Отдел аренды", "usmanova-asel", "Asel Usmanova", "Rentals department"],
  ["Абдулла Дурсун", "Водитель", "abdullah-dursun", "Abdullah Dursun", "Driver"],
  ["Бахтияр Акиф", "Руководитель отдела продаж в Анталии", "bahtiyar-akif", "Bahtiyar Akif", "Head of sales in Antalya"],
  ["Гульнара Кая", "Эксперт по недвижимости", "gulnara-kaya", "Gulnara Kaya", "Property expert"],
  ["Григорий Лазарев", "Эксперт по недвижимости", "grigory-lazarev", "Grigory Lazarev", "Property expert"],
  ["Муслим Шаруддин", "Директор офиса в Анталии", "muslim", "Muslim Sharuddin", "Director of the Antalya office"],
  ["Магомед Оздомиров", "Экономист", "magomed-ozdomirov", "Magomed Ozdomirov", "Economist"],
  ["Эмре Айдын", "Координатор объектов", "ogu", "Emre Aydın", "Property coordinator"],
  ["Огузхан Каймакчы", "Координатор объектов", "empty", "Oğuzhan Kaymakçı", "Property coordinator"],
  ["Иса Той", "Бухгалтер", "isa", "İsa Toy", "Accountant"],
].map(([name, role, photo, nameEn, roleEn]) => ({ name, role, photo: `/img/about/team/${photo}.webp`, nameEn, roleEn }));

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
  const ids = ["nataliya-yudakova", "elena-gecher", "gulnara-kaya", "grigory-lazarev", "bahtiyar-akif"];
  return ids
    .map((id) => TEAM.find((m) => m.photo.endsWith(`/${id}.webp`)))
    .filter((m): m is Member => Boolean(m))
    .map((m) => ({ name: en ? m.nameEn : m.name, role: en ? m.roleEn : m.role, photo: m.photo }));
}
