import { getAllProperties } from "@/lib/api";
import { geoIndex, layoutRows, listingPath, priceOf, select, stats } from "@/lib/catalog";
import { CONTACTS, RATINGS } from "@/lib/contacts";
import { objects } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { R } from "@/lib/routes";
import { serviceHref, servicesHere } from "@/lib/services";
import { SITE_URL } from "@/lib/site";
import { LEADER_SLUG } from "@/lib/leader";
import { withLang } from "@/lib/lang";

// /llms.txt (spec 11.1): what the company is, its key sections, and a price summary
// per city and district, rebuilt with the catalogue cache.
export const revalidate = 600;

const eur = (n: number | null) => (n ? `${n.toLocaleString("ru-RU")} €` : "нет данных");
const u = (p: string) => `${SITE_URL}${p}`;

export async function GET() {
  const all = await getAllProperties();
  const geo = geoIndex(all);
  // "22 декабря 2026 г." already ends with a dot: drop it so the sentence below does not get two.
  const date = new Date().toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).replace(/\.$/, "");
  const total = stats(all);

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
    ...CONTACTS.offices.map((o) => `- Офис в ${o.id === "alanya" ? "Алании" : "Анталии"}: ${o.addressRu}. Карта: ${o.map}`),
    `- Владелец компании: [Расул Чечен](${u(R.member(LEADER_SLUG))}). [Команда](${u(R.team)}).`,
    `- Оценки на картах (21.12.2026): ${RATINGS.map((r) => `${r.src} ${r.city} ${r.value.toFixed(1).replace(".", ",")} (${r.count})`).join(", ")}.`,
    "",
    "## Разделы",
    "",
    `- [Каталог недвижимости в Турции](${u(R.catalog)}): ${objects(total.n)}`,
    `- [Новостройки от застройщиков](${u(R.complexes)})`,
    ...servicesHere().map((s) => `- [${s.name}](${u(serviceHref(s.slug, R))}): ${s.short}`),
    `- [Вопросы и ответы](${u(R.faq)})`,
    `- [О компании](${u(R.about)})`,
    `- [Отзывы клиентов](${u(R.reviews)})`,
    `- [Контакты и офисы](${u(R.contacts)})`,
    "",
    "## English version",
    "",
    ...withLang("en", () => [
      `- [Property in Turkey](${u(R.catalog)}): ${objects(total.n)}`,
      `- [New builds from developers](${u(R.complexes)})`,
      ...servicesHere().map((s) => `- [${s.name}](${u(serviceHref(s.slug, R))}): ${s.short}`),
      `- [About AZPO Estate](${u(R.about)}): in the Turkish property market since 2003, licence no. 0703734 (Taşınmaz Ticareti Yetki Belgesi), offices in Alanya and Antalya; Russian, English and Turkish spoken`,
      `- [Contacts and offices](${u(R.contacts)})`,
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
