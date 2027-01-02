// The presentation of an object as a PDF: what a buyer saves, prints or shows to the family, and what a manager sends.
import { join } from "node:path";
import { Document, Font, G, Image, Link, Page, Path, Polygon, StyleSheet, Svg, Text, View, renderToBuffer, type TextProps } from "@react-pdf/renderer";
import QRCode from "qrcode";
import type { PropsWithChildren } from "react";
import type { Property, Near } from "@/lib/api";
import { nearLabel } from "@/lib/api";
import { CONTACTS, lineOf } from "@/lib/contacts";
import { formatPrice, money, withCur } from "@/lib/format";
import { cityName, districtName } from "@/lib/geo";
import { COST_NAMES } from "@/lib/guide/cost-names";
import { purchaseCosts, roundEstimate, upkeep, type PerEur } from "@/lib/guide/costs";
import { comma, curLang, dirOf, isEn, notRu, tr, locale, dayLocale } from "@/lib/lang";
import { ESTATE, ESTATE_TRANSFORM, MARK_BAR, MARK_BASE, WORD } from "@/lib/logo-paths";
import { photoDataUrl } from "@/lib/og";
import { officeOfCity } from "@/lib/offices";

Font.register({
  family: "Lato",
  fonts: ([["Regular", 400], ["Bold", 700]] as const).map(([file, fontWeight]) => ({ src: join(process.cwd(), "src/fonts/og", `Lato-${file}.ttf`), fontWeight })),
});
// The same file with Persian digits; it has Latin letters too.
Font.register({
  family: "Vazirmatn",
  fonts: ([["Regular", 400], ["Bold", 700]] as const).map(([file, fontWeight]) => ({ src: join(process.cwd(), "src/fonts/og", `Vazirmatn-FD-${file}.ttf`), fontWeight })),
});
// Words are never cut: the library hyphenates by English rules.
Font.registerHyphenationCallback((word) => [word]);

const INK = "#163457", BLUE = "#2e5a90", SKY = "#3fb9e7", SAND = "#f1f5fa", GREY = "#5b6b80", LINE = "#dbe4ee";
const s = StyleSheet.create({
  page: { fontFamily: "Lato", fontSize: 10, color: INK, paddingTop: 34, paddingBottom: 62, paddingHorizontal: 36 },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  small: { fontSize: 8.5, color: GREY },
  h1: { fontSize: 22, fontWeight: 700, lineHeight: 1.2 },
  h2: { fontSize: 14, fontWeight: 700, marginBottom: 8, lineHeight: 1.2 },
  tile: { flexGrow: 1, flexBasis: 0, backgroundColor: SAND, borderRadius: 10, paddingVertical: 9, paddingHorizontal: 10 },
  foot: { position: "absolute", left: 36, right: 36, bottom: 24, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 1, borderTopColor: LINE, paddingTop: 8, fontSize: 8.5, color: GREY },
  row: { flexDirection: "row", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: LINE, paddingVertical: 5 },
});

/**
 * Text with the line height of the document: set on the page itself, it would hide the footer. The library multiplies
 * it by the size named beside it (18 when there is none), so the size is always named.
 */
const T = ({ style, ...rest }: PropsWithChildren<TextProps>) => <Text {...rest} style={[{ fontSize: 10, lineHeight: 1.4, ...(rtl() && { textAlign: "right", direction: "rtl" }) }, ...(Array.isArray(style) ? style : style ? [style] : [])]} />;

const rtl = () => dirOf(curLang()) === "rtl";
/** Rows run from right to left in Persian. */
const row = () => (rtl() ? "row-reverse" : "row");

const Logo = ({ height }: { height: number }) => (
  <Svg width={(height * 3478) / 875} height={height} viewBox="60 58 3478 875">
    <Path d={MARK_BAR} fill={BLUE} />
    <Path d={MARK_BASE} fill={SKY} />
    {WORD.map(([v, kind]) => (kind === "d" ? <Path key={v} d={v} fill={BLUE} /> : <Polygon key={v} points={v} fill={BLUE} />))}
    <G transform={ESTATE_TRANSFORM}>{ESTATE.map((d) => <Path key={d} d={d} fill={BLUE} />)}</G>
  </Svg>
);

/** The beginning of a long description, up to the end of a sentence. */
export function shorten(text: string, max = 1500): string {
  const t = text.replace(/[ \t]+/g, " ").replace(/\n{2,}/g, "\n").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(".\n"), cut.lastIndexOf("! "));
  return end > max / 2 ? cut.slice(0, end + 1) : `${cut.replace(/\s\S*$/, "")}…`;
}

export interface PdfInput {
  p: Property;
  title: string;
  url: string;
  description: string | null;
  facts: [string, string][];
  /** Labels of the facts for the big tiles of the first page. */
  tiles: string[];
  features: string[];
  near: Near[];
  aidat: number | null;
  /** Prices of the paperwork make sense for homes only. */
  costs: boolean;
  isNew: boolean;
  perEur: PerEur;
}

const PHOTOS = 7;

export async function objectPdf(o: PdfInput): Promise<Buffer> {
  const { p } = o;
  const en = isEn();
  const loc = locale();
  const photos: string[] = [];
  // One at a time: a small server and photos of several megabytes.
  for (const src of p.images.slice(0, PHOTOS + 3)) {
    if (photos.length === PHOTOS) break;
    const first = photos.length === 0;
    const data = await photoDataUrl(src, first ? 1400 : 760, first ? 910 : 580);
    if (data) photos.push(data);
  }
  const qr = await QRCode.toDataURL(o.url, { margin: 0, width: 240, color: { dark: INK, light: "#ffffff" } });
  const office = CONTACTS.offices.find((x) => x.id === officeOfCity(p.city)) ?? CONTACTS.offices[0];
  const place = [p.districtSlug && districtName(p.districtSlug, p.district), cityName(p.city), tr("Турция", "Turkey")].filter(Boolean).join(comma(curLang()));
  const today = new Date().toLocaleDateString(dayLocale(), { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).replace(/ г\.$/, "");
  const price = `${p.priceMax ? tr("от ", "from ") : ""}${formatPrice(p.price, p.currency)}`;
  const mln = (v: number) => (v / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 });
  const other = p.priceEur
    ? curLang() === "fa"
      ? `حدود ${formatPrice(Math.round((p.priceEur * (p.currency === "EUR" ? o.perEur.USD : 1)) / 1000) * 1000, p.currency === "EUR" ? "USD" : "EUR")}`
      : notRu()
      ? `${en ? "about" : "etwa"} ${formatPrice(Math.round((p.priceEur * (p.currency === "EUR" ? o.perEur.USD : 1)) / 1000) * 1000, p.currency === "EUR" ? "USD" : "EUR")}`
      : `около ${mln(p.priceEur * o.perEur.RUB)} млн руб.`
    : null;
  const euro = (a: number, b = a) => {
    const [x, y] = [roundEstimate(a), roundEstimate(b)].map((v) => v.toLocaleString(loc));
    if (rtl()) return withCur(x === y ? x : `${x} تا ${y}`);
    const text = x === y ? x : `${x}–${y}`;
    return en ? `€${text}` : `${text} €`;
  };
  const area = p.area ?? 60;
  const buy = o.costs && p.priceEur ? purchaseCosts({ price: p.priceEur, area, isNew: o.isNew, wholeFee: true, remote: false, citizenship: false }, o.perEur.TRY) : null;
  const keep = upkeep({ area, aidat: o.aidat }, o.perEur.TRY);
  // The facts a buyer compares first; the rest of the distances go in one line under them.
  const tiles = o.facts.filter(([k]) => o.tiles.includes(k)).slice(0, 5);
  const near = o.near.filter((n) => !tiles.some(([k]) => k === nearLabel(n.key)));

  const Head = () => (
    <View style={[s.head, { flexDirection: row() }]} fixed>
      <Logo height={26} />
      <T style={s.small}>{rtl() ? `${today} · ID ${p.id}` : `ID ${p.id} · ${today}`}</T>
    </View>
  );
  const Foot = () => (
    <View style={[s.foot, { flexDirection: row() }]} fixed>
      <Text>AZPO Estate · {lineOf(curLang()).phone} · {CONTACTS.email}</Text>
      <Text render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );

  return renderToBuffer(
    <Document title={`${o.title}, ID ${p.id}`} author="AZPO Estate" language={curLang()}>
      <Page size="A4" style={[s.page, rtl() ? { fontFamily: "Vazirmatn" } : {}]}>
        <Head />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- a PDF image has no alt */}
        {photos[0] && <Image src={photos[0]} style={{ width: "100%", height: 392, borderRadius: 14, objectFit: "cover" }} />}
        <View style={{ flexDirection: row(), gap: 24, marginTop: 18 }}>
          <View style={{ flexGrow: 1, flexBasis: 0 }}>
            <T style={s.h1}>{o.title}</T>
            <T style={{ marginTop: 5, fontSize: 11, color: GREY }}>{place}</T>
          </View>
          <View style={{ alignItems: rtl() ? "flex-start" : "flex-end" }}>
            <T style={{ fontSize: 24, fontWeight: 700, color: BLUE, lineHeight: 1.2 }}>{price}</T>
            {other && <T style={{ marginTop: 3, color: GREY }}>{other}</T>}
          </View>
        </View>
        {tiles.length > 0 && (
          <View style={{ flexDirection: row(), gap: 7, marginTop: 16 }}>
            {tiles.map(([k, v]) => (
              <View key={k} style={s.tile}>
                <T style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.2 }}>{v}</T>
                <T style={[s.small, { marginTop: 2 }]}>{curLang() === "de" ? k : k.toLowerCase()}</T>
              </View>
            ))}
          </View>
        )}
        {near.length > 0 && <T style={{ marginTop: 14, color: GREY }}>{near.map((n) => `${nearLabel(n.key)} ${n.text}`).join(" · ")}</T>}
        <View style={{ marginTop: "auto", flexDirection: row(), alignItems: "center", gap: 16, backgroundColor: BLUE, borderRadius: 14, padding: 16, color: "#fff" }}>
          <View style={{ backgroundColor: "#fff", borderRadius: 8, padding: 6 }}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- a PDF image has no alt */}
            <Image src={qr} style={{ width: 66, height: 66 }} />
          </View>
          <View style={{ flexGrow: 1, flexBasis: 0 }}>
            <T style={{ fontSize: 13, fontWeight: 700 }}>{tr("Все фото и свежая цена на сайте", "All photos and today's price on the site")}</T>
            <Link src={o.url} style={{ color: "#fff", fontSize: 10, marginTop: 3, ...(rtl() && { textAlign: "right" as const }) }}>{o.url.replace(/^https?:\/\//, "")}</Link>
            <T style={{ marginTop: 5 }}><Link src={`${lineOf(curLang()).whatsapp}?text=${encodeURIComponent(tr(`Здравствуйте! Интересует объект ID ${p.id}`, `Hello! I am interested in property ID ${p.id}`, { fa: `سلام! ملک با کد ID ${p.id} برایم جالب است`, de: `Guten Tag! Ich interessiere mich für die Immobilie ID ${p.id}` }))}`} style={{ color: "#fff" }}>{tr("Телефон и WhatsApp", "Phone and WhatsApp")}: {rtl() ? "\u200e" : ""}{lineOf(curLang()).phone}</Link></T>
          </View>
        </View>
        <Foot />
      </Page>

      {photos.length > 1 && (
        <Page size="A4" style={[s.page, rtl() ? { fontFamily: "Vazirmatn" } : {}]}>
          <Head />
          <View style={{ flexDirection: row(), flexWrap: "wrap", gap: 10 }}>
            {photos.slice(1).map((src, i, all) => (
              // eslint-disable-next-line jsx-a11y/alt-text -- a PDF image has no alt
              <Image key={i} src={src} style={{ width: all.length % 2 && i === 0 ? 523 : 256.5, height: all.length % 2 && i === 0 ? 300 : 226, borderRadius: 12, objectFit: "cover" }} />
            ))}
          </View>
          <Foot />
        </Page>
      )}

      <Page size="A4" style={[s.page, rtl() ? { fontFamily: "Vazirmatn" } : {}]}>
        <Head />
        {o.description && (
          <View style={{ marginBottom: 18 }}>
            <T style={s.h2}>{tr("Описание", "Description")}</T>
            <T style={{ lineHeight: 1.5 }}>{shorten(o.description)}</T>
          </View>
        )}
        <View style={{ marginBottom: 18 }}>
          <T style={s.h2} minPresenceAhead={60}>{tr("Характеристики", "Details")}</T>
          <View style={{ flexDirection: row(), flexWrap: "wrap", columnGap: 24 }}>
            {o.facts.map(([k, v]) => (
              <View key={k} style={[s.row, { width: 249.5, flexDirection: row() }]} wrap={false}>
                <T style={{ color: GREY }}>{k}</T>
                <T style={{ fontWeight: 700 }}>{v}</T>
              </View>
            ))}
          </View>
        </View>
        {o.features.length > 0 && (
          <View wrap={false} style={{ marginBottom: 18 }}>
            <T style={s.h2}>{tr("Что есть в доме и рядом", "In the building and around")}</T>
            <T style={{ lineHeight: 1.6 }}>{o.features.join(" · ")}</T>
          </View>
        )}
        {buy && p.priceEur && (
          <View wrap={false} style={{ marginBottom: 18 }}>
            <T style={s.h2}>{tr("Расходы при покупке", "Costs of buying")}</T>
            <View style={{ flexDirection: row(), gap: 24 }}>
              <View style={{ width: 249.5 }}>
                {buy.rows.map((r) => (
                  <View key={r.key} style={[s.row, { flexDirection: row() }]}>
                    <T style={{ color: GREY }}>{tr(COST_NAMES[r.key].name[0], COST_NAMES[r.key].name[1])}{r.key === "deed" ? (rtl() ? "، 4٪" : curLang() === "de" ? ", 4\u00a0%" : ", 4%") : ""}</T>
                    <T style={{ fontWeight: 700 }}>{euro(r.min, r.max)}</T>
                  </View>
                ))}
              </View>
              <View style={{ width: 249.5 }}>
                <View style={{ backgroundColor: SAND, borderRadius: 10, padding: 12 }}>
                  <T style={s.small}>{tr("Цена вместе с дополнительными расходами", "The price with the additional costs")}</T>
                  <T style={{ fontSize: 16, fontWeight: 700, color: BLUE }}>{rtl() ? [p.priceEur + buy.min, p.priceEur + buy.max].map((v) => Math.round(v / 100) * 100).map((v, i) => (i ? money(v) : v.toLocaleString(loc))).join(" تا ") : `${en ? "€" : ""}${[p.priceEur + buy.min, p.priceEur + buy.max].map((v) => (Math.round(v / 100) * 100).toLocaleString(loc)).join("–")}${en ? "" : " €"}`}</T>
                  <T style={[s.small, { marginTop: 8 }]}>{keep.known ? tr("Айдат этого дома, в месяц", "The fee of this building, a month") : tr("Айдат, в месяц: обычно в комплексах Алании", "Building fee, a month: usual in Alanya")}</T>
                  <T style={{ fontSize: 13, fontWeight: 700 }}>{euro(keep.aidat.min, keep.aidat.max)}</T>
                </View>
                <T style={[s.small, { marginTop: 8 }]}>{tr("Оценка на день выпуска документа. Сбор за ТАПУ посчитан целиком, по закону половину платит продавец. Комиссия агентства, НДС и мебель не входят.", "An estimate for the day of this document. The deed fee is counted in full; by law the seller pays half. The agent's commission, VAT and furniture are not included.")}</T>
              </View>
            </View>
          </View>
        )}
        <View wrap={false} style={{ backgroundColor: SAND, borderRadius: 12, padding: 14 }}>
          <T style={{ fontSize: 12, fontWeight: 700 }}>{tr(`Посмотреть вживую: офис AZPO в ${office.cityIn}`, `See it in person: the AZPO office in ${office.cityEn}`, { fa: `از نزدیک ببینید: دفتر AZPO در ${tr(office.city, office.cityEn)}`, de: `Persönlich ansehen: das AZPO-Büro in ${office.cityEn}` })}</T>
          <T style={{ marginTop: 3, color: GREY }}>{notRu() ? office.address : office.addressRu}</T>
          <T style={{ color: GREY }}>{office.hours.map((h) => `${tr(h.ru, h.en)} ${h.opens}–${h.closes}`).join(comma(curLang()))}</T>
        </View>
        <T style={[s.small, { marginTop: 10 }]}>{tr("Цена и наличие могут измениться. Документ носит справочный характер и не является офертой.", "The price and availability may change. This document is for information and is not an offer.")}</T>
        <Foot />
      </Page>
    </Document>,
  );
}
