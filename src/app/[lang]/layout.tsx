import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "../globals.css";
import { notFound } from "next/navigation";
import { LANGS, OG_LOCALE, isLang } from "@/lib/i18n";
import { dirOf, setLang, tr } from "@/lib/lang";
import Header, { type MenuCity, type MenuPick, type MenuService, type MenuType } from "@/components/Header";
import { getAllProperties } from "@/lib/api";
import { INDEX_MIN, TYPES, geoIndex, listingPath, select, type Query } from "@/lib/catalog";
import { cityName, districtName } from "@/lib/geo";
import Footer from "@/components/Footer";
import FloatingContact from "@/components/FloatingContact";
import ScrollTop from "@/components/ScrollTop";
import FavToast from "@/components/FavToast";
import Motion from "@/components/Motion";
import NotFoundTrail from "@/components/NotFoundTrail";
import RatesSeed from "@/components/RatesSeed";
import { getEurPerUsd } from "@/lib/fx";
import Consent from "@/components/Consent";
import Words from "@/components/Words";
import { R } from "@/lib/routes";
import { guideMenu } from "@/lib/guide/menu";
import { faFeatured } from "@/lib/fa/guide-menu";
import { serviceHref, servicesHere } from "@/lib/services";
import { openVacancies } from "@/lib/vacancies";
import { baseFor } from "@/lib/domains";
import { INDEXABLE, JsonLd, SITE_NAME, organizationLd } from "@/lib/site";

// Lato is the brand typeface. These are the Lato 2.0 files from the azpo.ru source,
// subset to Latin, Turkish and Cyrillic, so Russian text is set in Lato too
// (Google Fonts' Lato has no Cyrillic, so azpo.ru falls back to a system font).
const lato = localFont({
  src: [
    { path: "../../fonts/Lato-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/Lato-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
  // Two weights only (400, 700): the azpo.ru look needs no Light or Black, half the font bytes of before.
  // Not preloaded: four weights (~150 KB) requested ahead of everything took the bandwidth a phone needs for
  // the first photo (the LCP element on the home page, landings and cards). The text shows in the fallback
  // font for a moment instead. Mobile LCP on a card: 4.1 s → 2.8 s in a local Lighthouse run.
  preload: false,
  // Width-matched stand-ins from globals.css instead of Next's own (Arial only, measured on Latin text).
  adjustFontFallback: false,
  fallback: ["Lato Fallback Arial", "Lato Fallback Roboto", "system-ui", "Segoe UI", "Arial"],
});

// Persian: Vazirmatn (OFL), Arabic letters only, so Latin words stay in Lato. This cut draws the Latin digits
// of the code as ۰–۹, so numbers need no conversion. Downloaded only by pages that use it (globals.css, :lang(fa)).
const vazir = localFont({
  src: [
    { path: "../../fonts/Vazirmatn-FD-NL-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/Vazirmatn-FD-NL-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-vazir",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0025, U+0030-0039, U+0600-06FF, U+0750-077F, U+200C-200F, U+FB50-FDFF, U+FE70-FEFC" }],
});

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  setLang(lang);
  return {
  // Relative canonical and Open Graph addresses resolve on the language's own domain (azpo.ru or azpo.com).
  metadataBase: new URL(baseFor(isLang(lang) ? lang : "ru")),
  title: {
    default: tr("Недвижимость в Турции — купить квартиру или виллу у моря | AZPO Estate", "Property in Turkey: buy an apartment or villa by the sea | AZPO Estate"),
    template: "%s | AZPO Estate",
  },
  description: tr(
    "Квартиры, виллы и новостройки в Алании, Анталии, Стамбуле и других городах Турции от застройщиков. Полное сопровождение сделки, ВНЖ и гражданство Турции.",
    "Apartments, villas and new builds in Alanya, Antalya, Istanbul and across Turkey from developers. Full purchase support, residence permits and citizenship.",
  ),
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: OG_LOCALE[isLang(lang) ? lang : "ru"], siteName: SITE_NAME },
  twitter: { card: "summary_large_image" },
  robots: INDEXABLE ? { index: true, follow: true } : { index: false, follow: true },
  formatDetection: { telephone: false },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION,
  },
  };
}

export const viewport: Viewport = { themeColor: "#2e5a90", width: "device-width", initialScale: 1 };

// Every language lives on its own URL prefix (/ru/…); unknown prefixes are a 404 (notFound below).
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  setLang(lang);
  const all = await getAllProperties();
  const geo = geoIndex(all);
  const types: MenuType[] = TYPES.map((t) => ({ href: listingPath({ deal: "sale", type: t.slug }), label: t.name, count: all.filter((p) => p.types.includes(t.api)).length }))
    .filter((t) => t.count > 0);
  const menu: MenuCity[] = [...geo.cities]
    .sort((a, b) => b[1].count - a[1].count)
    .map(([city, c]) => ({
      href: listingPath({ city }),
      label: cityName(city),
      count: c.count,
      districts: [...c.districts].sort((a, b) => b[1].count - a[1].count).slice(0, 5)
        .map(([d, v]) => ({ href: listingPath({ city, district: d }), label: districtName(d, v.name) })),
    }));
  const picks: MenuPick[] = ([
    [tr("С видом на море", "Sea view"), "sea-view"],
    [tr("Первая линия", "Beachfront"), "first-line"],
    [tr("Под гражданство", "For citizenship"), "citizenship"],
    [tr("Под ВНЖ", "For a residence permit"), "residence-permit"],
    [tr("До 100 000 €", "Up to €100,000"), "price-to-100000"],
  ] as [string, string][])
    .map(([label, feature]) => {
      const q: Omit<Query, "page"> = { deal: "sale", type: "apartments", feature };
      return { label, href: listingPath(q), count: select(all, q).length };
    })
    .filter((p) => p.count >= INDEX_MIN);
  // The exclusives come first, from the first object on.
  const exclusive: Omit<Query, "page"> = { deal: "sale", feature: "exclusive" };
  const exclusives = select(all, exclusive).length;
  if (exclusives) picks.unshift({ label: tr("Эксклюзив AZPO", "AZPO exclusives"), href: listingPath(exclusive), count: exclusives });
  const projects = all.filter((p) => p.isProject).length;
  const services: MenuService[] = servicesHere()
    .filter((s) => s.slug !== "citizenship")
    .map((s) => ({ slug: s.slug, href: serviceHref(s.slug, R), label: s.menu ?? s.name, hint: s.hint ?? "" }));
  const vacancies = (await openVacancies(lang)).length;
  const eurPerUsd = await getEurPerUsd();
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body className={`${lato.variable} ${vazir.variable} flex min-h-screen flex-col pb-[calc(5.5rem+env(safe-area-inset-bottom))] antialiased lg:pb-0`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-4 focus:py-2">
          {tr("Перейти к содержанию", "Skip to content")}
        </a>
        <RatesSeed eurPerUsd={eurPerUsd} />
        <Words lang={lang}>
        <Header cities={menu} types={types} picks={picks} projects={projects} services={services} guide={[...guideMenu(), ...faFeatured()].map(({ icon, ...g }) => ({ ...g, slug: icon }))} vacancies={vacancies} />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <FloatingContact />
        <ScrollTop />
        <FavToast />
        <Motion />
        <NotFoundTrail />
        <JsonLd data={organizationLd} />
        {process.env.VERCEL ? <Analytics /> : null}
        {process.env.VERCEL ? <SpeedInsights /> : null}
        <Consent privacyHref={R.privacy} lang={lang} />
        </Words>
      </body>
    </html>
  );
}
