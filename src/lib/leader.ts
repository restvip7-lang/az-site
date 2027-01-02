// The head of AZPO: his page /team/rasul-chechen/ and the card in "Почему нам доверяют" on the home page.
// Draft text for the owner to check (21.12.2026); facts so far: owner, languages.

import { curLang } from "./lang";
import { LEADER_FA } from "./fa/leader";
import { LEADER_DE } from "./de/leader";

export const LEADER_SLUG = "rasul-chechen";

/** The owner's own number and mailbox (Anuar, 22.12.2026): clients may call or write to him directly. */
export const LEADER_CONTACTS = {
  phone: "+90 555 170 85 55",
  phoneHref: "tel:+905551708555",
  whatsapp: "https://wa.me/905551708555",
  telegram: "https://t.me/+905551708555",
  email: "rasul@azpo.com",
};

export interface Leader {
  name: string;
  role: string;
  photo: string;
  languages: string[];
  short: string;
  lead: string;
  quote: string;
  about: string[];
  principles: [string, string][];
}

const RU: Leader = {
  name: "Расул Чечен",
  role: "Владелец компании AZPO Estate",
  photo: "/img/about/team/resul.webp",
  languages: ["Русский", "Турецкий", "Чеченский"],
  short: "Отвечает за то, чтобы каждая сделка AZPO была проверенной и понятной клиенту, а помощь не заканчивалась после покупки.",
  lead: "Руководит AZPO Estate — агентством недвижимости, которое работает в Турции с 2003 года и помогает покупателям из России и СНГ купить жильё в Алании и Анталии.",
  quote: "Недвижимость за рубежом покупают надолго. Моя задача — чтобы клиент принимал решение спокойно: с проверенными документами, понятной ценой и командой, которая остаётся рядом и после сделки.",
  about: [
    "Расул Чечен — владелец AZPO Estate. Компания работает на рынке недвижимости Турции с 2003 года, у неё офисы в Алании и Анталии и команда экспертов, юристов и координаторов.",
    "Расул говорит на русском, турецком и чеченском языках. Он одинаково свободно общается с покупателями из России и СНГ и с турецкими застройщиками, юристами и государственными службами, поэтому вопросы клиентов решаются напрямую, без посредников и потери смысла при переводе.",
    "Под его руководством AZPO ведёт клиента по полному циклу: подбор объекта, проверка документов до задатка, сделка и получение ТАПУ, оформление ВНЖ или гражданства, а после покупки — ремонт, мебель, коммунальные услуги, сдача в аренду и собственный трансфер.",
    "Расул лично следит за качеством работы команды и не прячется за менеджерами. С вопросом или замечанием по работе компании пишите ему напрямую в WhatsApp или Telegram, звоните или отправьте письмо: контакты внизу страницы.",
  ],
  principles: [
    ["Проверка до задатка", "Юристы AZPO проверяют ТАПУ, искан, долги и застройщика до того, как клиент платит деньги."],
    ["Понятная цена", "Клиент заранее знает стоимость объекта и все расходы на сделку: сбор ТАПУ, перевод, нотариус, страховку."],
    ["Один эксперт от начала до конца", "Клиента ведёт эксперт AZPO: от первого звонка до ключей и после покупки."],
    ["Связь с руководителем", "Телефон, WhatsApp, Telegram и почта владельца компании открыты: писать можно напрямую."],
  ],
};

export const EN: Leader = {
  name: "Resul Çeçen",
  role: "Owner of AZPO Estate",
  photo: "/img/about/team/resul.webp",
  languages: ["Russian", "Turkish", "Chechen"],
  short: "Makes sure every AZPO deal is checked and clear to the client, and that help doesn't end after the purchase.",
  lead: "Heads AZPO Estate, an agency that has been working in Turkey since 2003 and helps buyers from Russia and the CIS buy homes in Alanya and Antalya.",
  quote: "People buy property abroad for the long term. My job is to let the client decide calmly: with checked documents, a clear price and a team that stays with them after the deal.",
  about: [
    "Resul Çeçen is the owner of AZPO Estate. The company has worked in the Turkish property market since 2003, with offices in Alanya and Antalya and a team of experts, lawyers and coordinators.",
    "Resul speaks Russian, Turkish and Chechen. He talks just as easily with buyers from Russia and the CIS as with Turkish developers, lawyers and public offices, so clients' questions are solved directly, with nothing lost in translation.",
    "Under his lead, AZPO takes the client through the whole cycle: choosing a property, checking documents before the deposit, the deal and the title deed, the residence permit or citizenship, and after the purchase renovation, furniture, utilities, renting out and its own transfer service.",
    "Resul personally keeps an eye on the quality of the team's work and does not hide behind managers. With a question or a comment about the company, message him directly on WhatsApp or Telegram, call or send an e-mail: his contacts are at the bottom of this page.",
  ],
  principles: [
    ["Checks before the deposit", "AZPO lawyers check the title deed, iskan, debts and the developer before the client pays."],
    ["A clear price", "The client knows the price and all costs of the deal in advance: title deed fee, translation, notary, insurance."],
    ["One expert from start to finish", "An AZPO expert looks after the client from the first call to the keys and after."],
    ["Direct line to the owner", "The owner's phone, WhatsApp, Telegram and e-mail are public: you can write to him directly."],
  ],
};

export const leader = (): Leader => ({ ru: RU, en: EN, fa: LEADER_FA, de: LEADER_DE })[curLang()];
