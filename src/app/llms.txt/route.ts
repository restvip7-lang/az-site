import { getAllProperties } from "@/lib/api";
import { AREAS, areaGuide, areaName } from "@/lib/areas";
import { geoIndex, layoutRows, listingPath, priceOf, select, stats } from "@/lib/catalog";
import { CONTACTS, RATINGS } from "@/lib/contacts";
import { objects } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { R } from "@/lib/routes";
import { serviceHref, servicesHere } from "@/lib/services";
import { absUrl } from "@/lib/site";
import { LEADER_SLUG } from "@/lib/leader";
import { guideMenu } from "@/lib/guide/menu";
import { langList } from "@/lib/content";
import { getTeam } from "@/lib/team";
import { withLang } from "@/lib/lang";
import { CITIZEN_RULES_RU, CITIZEN_TERM_RU, RESIDENCE_CLOSED_RU, RESIDENCE_FAMILY_RU, RESIDENCE_PRICE_RU, RULES_CHECKED, citizenshipSources, residenceSources } from "@/lib/legal";

// /llms.txt (spec 11.1): what the company is, its key sections, and a price summary
// per city and district, rebuilt with the catalogue cache.
export const revalidate = 600;

const eur = (n: number | null) => (n ? `${n.toLocaleString("ru-RU")} €` : "нет данных");
const u = (p: string) => absUrl(p);

export async function GET() {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  // "22 декабря 2026 г." already ends with a dot: drop it so the sentence below does not get two.
  const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).replace(/\.$/, "");
  const total = stats(all);
  const team = await getTeam();

  const exclusives = select(all, { deal: "sale", feature: "exclusive" });
  const exclusiveUrl = () => u(listingPath({ deal: "sale", feature: "exclusive" }));

  const lines: string[] = [
    "# AZPO Estate",
    "",
    `> Агентство недвижимости в Турции с офисами в Алании и Анталии. Продаёт квартиры, виллы и новостройки турецких застройщиков, сопровождает сделку (юридическая проверка, ТАПУ), оформляет ВНЖ и гражданство за инвестиции, оказывает сервис после покупки, возит клиентов на своих машинах (VIP-трансфер). AZPO не застройщик: проекты в каталоге принадлежат застройщикам-партнёрам.`,
    "",
    `Контакты: ${CONTACTS.phone}, ${CONTACTS.email}, WhatsApp ${CONTACTS.whatsapp}.`,
    "",
    "## Факты о компании",
    "",
    "- Работает на рынке недвижимости Турции с 2003 года.",
    "- Лицензия на торговлю недвижимостью № 0703734 (Taşınmaz Ticareti Yetki Belgesi, Министерство торговли Турции).",
    "- Языки обслуживания: русский, английский, турецкий.",
    ...CONTACTS.offices.map((o) => `- Офис в ${o.id === "alanya" ? "Алании" : "Анталии"}: ${o.addressRu}. Часы работы: ${o.hours.map((h) => `${h.ru.toLowerCase()} ${h.opens.replace(/^0/, "")}–${h.closes.replace(/^0/, "")}`).join(", ")}, вс выходной (время Турции, UTC+3). Карта: ${o.map}`),
    `- Владелец компании: [Расул Чечен](${u(R.member(LEADER_SLUG))}). [Команда](${u(R.team)}).`,
    ...team.filter((m) => m.phone).map((m) => `- ${m.name}, ${m.role[0].toLowerCase()}${m.role.slice(1)}: ${langList(m, "ru").toLowerCase()}. WhatsApp ${m.phone}.`),
    `- Оценки на картах (21.12.2026): ${RATINGS.map((r) => `${r.src} ${r.city} ${r.value.toFixed(1).replace(".", ",")} (${r.count})`).join(", ")}.`,
    "",
    `## ВНЖ и гражданство при покупке (правила проверены: ${RULES_CHECKED()})`,
    "",
    `- [ВНЖ](${u(R.service("residence-permit"))}): ${RESIDENCE_PRICE_RU}`,
    `- Закрытые кварталы: ${RESIDENCE_CLOSED_RU}`,
    `- Могут ли члены семьи получить ВНЖ по недвижимости собственника? ${RESIDENCE_FAMILY_RU}`,
    `- [Гражданство](${u(R.service("citizenship"))}): ${CITIZEN_RULES_RU.replace(/^Да\. /, "")} ${CITIZEN_TERM_RU}`,
    `- Источники: ${[...residenceSources(), ...citizenshipSources()].map((x) => (x.url ? `[${x.name}](${x.url})` : x.name)).join("; ")}.`,
    "",
    "## Разделы",
    "",
    `- [Каталог недвижимости в Турции](${u(R.catalog)}): ${objects(total.n)}`,
    `- [Новостройки от застройщиков](${u(R.complexes)})`,
    ...(exclusives.length ? [`- [Эксклюзивы AZPO](${exclusiveUrl()}): ${objects(exclusives.length)}, продаёт только AZPO по договору с собственником или как владелец; цена рядом с ценами похожих квартир в том же комплексе`] : []),
    ...servicesHere().map((s) => `- [${s.name}](${u(serviceHref(s.slug, R))}): ${s.short}`),
    ...guideMenu().map((g) => `- [${g.label}](${u(g.href)}): ${g.hint.toLowerCase()}`),
    `- [Цены на недвижимость в Турции](${u(R.prices)}): обычные цены 1+1, 2+1 и вилл по городам, подбор по бюджету, обзор рынка с официальной статистикой`,
    `- [Цены в Алании](${u(R.pricesCity("alanya"))}): по районам, планировкам и расстоянию до моря`,
    `- [Цены в Анталии](${u(R.pricesCity("antalya"))}): по районам, планировкам и расстоянию до моря`,
    `- [Районы Анталии на карте](${u(R.areas)}): море, расстояния, трамвай и цены в восьми районах`,
    ...AREAS.map((a) => `- [${areaName(a)}](${u(R.area(a.slug))}): ${areaGuide(a.slug).short}`),
    `- [Гражданам Казахстана](${u(R.kazakhstan)}): цены в тенге, перевод денег за квартиру, ВНЖ и запрет второго гражданства, налоги, прямые рейсы в Анталию`,
    `- [Покупателям из Германии](${u(R.germany)}): цены в евро и сравнение с городами Германии, порядок покупки, сообщение в Бундесбанк, ВНЖ и два гражданства, пенсия, налоги, наследство, рейсы`,
    `- [Вопросы и ответы](${u(R.faq)})`,
    `- [О компании](${u(R.about)})`,
    `- [Вакансии](${u(R.careers)}): работа в офисах в Алании и Анталии, форма для резюме`,
    `- [Отзывы клиентов](${u(R.reviews)})`,
    `- [Контакты и офисы](${u(R.contacts)})`,
    `- [Агентство недвижимости в Алании](${u(R.office("alanya"))}): офис, часы, дорога из аэропорта`,
    `- [Агентство недвижимости в Анталии](${u(R.office("antalya"))}): офис, часы, дорога из аэропорта`,
    "",
    "## English version",
    "",
    ...withLang("en", () => [
      `- [Property in Turkey](${u(R.catalog)}): ${objects(total.n)}`,
      `- [New builds from developers](${u(R.complexes)})`,
      ...(exclusives.length ? [`- [AZPO exclusives](${exclusiveUrl()}): ${objects(exclusives.length)}, sold only by AZPO under a contract with the owner or as the owner; the price next to similar homes in the same complex`] : []),
      ...servicesHere().map((s) => `- [${s.name}](${u(serviceHref(s.slug, R))}): ${s.short}`),
      ...guideMenu().map((g) => `- [${g.label}](${u(g.href)}): ${g.hint.toLowerCase()}`),
      `- [Property prices in Turkey](${u(R.prices)}): typical prices of 1+1 and 2+1 flats and villas by city, what a budget buys, a market review from official statistics`,
      `- [Property prices in Alanya](${u(R.pricesCity("alanya"))}): by district, layout and distance to the sea`,
      `- [Property prices in Antalya](${u(R.pricesCity("antalya"))}): by district, layout and distance to the sea`,
      `- [Areas of Antalya on the map](${u(R.areas)}): the sea, distances, the tram and prices in eight areas`,
      ...AREAS.map((a) => `- [${areaName(a)}](${u(R.area(a.slug))}): ${areaGuide(a.slug).short}`),
      `- [About AZPO Estate](${u(R.about)}): in the Turkish property market since 2003, licence no. 0703734 (Taşınmaz Ticareti Yetki Belgesi), offices in Alanya and Antalya; Russian, English and Turkish spoken`,
      `- [Careers](${u(R.careers)}): jobs in the Alanya and Antalya offices, a form to send a CV`,
      `- [Contacts and offices](${u(R.contacts)})`,
      `- [Real estate agency in Alanya](${u(R.office("alanya"))}): the office, opening hours, the way from the airport`,
      `- [Real estate agency in Antalya](${u(R.office("antalya"))}): the office, opening hours, the way from the airport`,
    ]),
    "",
    "## Цены по городам и районам",
    "",
    `Данные каталога AZPO на ${date}. Цены ориентировочные и не являются офертой: точную стоимость и наличие уточняйте у специалиста AZPO. Цены в долларах пересчитаны в евро по курсу ЕЦБ; средняя цена м² — по готовым объектам с одной ценой.`,
    "",
  ];

  for (const [city, c] of [...geo.cities].sort((a, b) => b[1].count - a[1].count)) {
    const st = stats(select(all, { city }));
    lines.push(`### [${cityName(city)}](${u(listingPath({ city }))})`, "");
    lines.push(`- ${objects(st.n)}, цены от ${priceOf(st.min)} до ${priceOf(st.max)}, средняя цена м² ${eur(st.avgM2)}`);
    for (const [d, v] of [...c.districts].sort((a, b) => b[1].count - a[1].count)) {
      if (v.count < 3) continue;
      const dItems = select(all, { city, district: d });
      const ds = stats(dItems);
      // Typical apartment price by layout (median of flats with one layout), so an answer can quote "1+1 about …".
      const lay = layoutRows(dItems).map((r) => `${r.layout} обычно ≈ ${eur(r.median)}`).join(", ");
      lines.push(`- [${districtName(d, v.name)}](${u(listingPath({ city, district: d }))}): ${objects(ds.n)}, от ${priceOf(ds.min)} до ${priceOf(ds.max)}, м² ${eur(ds.avgM2)}${lay ? `; квартиры: ${lay}` : ""}`);
    }
    lines.push("");
  }

  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=600" } });
}
