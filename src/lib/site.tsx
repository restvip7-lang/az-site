import { CONTACTS } from "./contacts";
import { absUrl, ruUrl } from "./domains";

export { absUrl };
/** The Russian site (azpo.ru): the company's home in structured data, the admin, the default. */
export const SITE_URL = ruUrl();
export const SITE_NAME = "AZPO Estate";

/** Search engines should index only the real domain, not the demo. */
export const INDEXABLE = process.env.NEXT_PUBLIC_INDEXABLE === "1";

/** Map points of the offices, from their Google Maps cards (22.12.2026). */
export const OFFICE_GEO: Record<string, { lat: number; lng: number; postalCode: string; district?: string }> = {
  alanya: { lat: 36.5425197, lng: 32.0321093, postalCode: "07400" },
  antalya: { lat: 36.8574478, lng: 30.7561243, postalCode: "07230", district: "Muratpaşa" },
};

type OfficeInfo = (typeof CONTACTS.offices)[number];

/** An office as its own place: address, map point, hours. url: its page on the site. */
export const officeLd = (o: OfficeInfo, url = `${SITE_URL}/ru/contacts/${o.id}/`) => ({
  "@type": "RealEstateAgent",
  "@id": `${SITE_URL}/#office-${o.id}`,
  name: `AZPO Estate ${o.cityEn}`,
  parentOrganization: { "@id": `${SITE_URL}/#organization` },
  url,
  image: `${SITE_URL}${o.photo}`,
  telephone: CONTACTS.phone.replace(/\s/g, ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: o.address,
    addressLocality: o.cityEn,
    postalCode: OFFICE_GEO[o.id]?.postalCode,
    addressRegion: "Antalya",
    addressCountry: "TR",
  },
  ...(OFFICE_GEO[o.id] ? { geo: { "@type": "GeoCoordinates", latitude: OFFICE_GEO[o.id].lat, longitude: OFFICE_GEO[o.id].lng } } : {}),
  hasMap: o.map,
  openingHoursSpecification: o.hours.map((h) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
  sameAs: [o.yandex],
  knowsLanguage: ["ru", "en", "tr", "fa"],
});

/**
 * The company for search engines and AI assistants: founded 2003, licence of the Ministry of Trade,
 * each office as its own place with map links, languages, profiles and the owner's page.
 * Each office with its opening hours. No star ratings: Google ignores self-published reviews.
 */
export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  "@id": `${SITE_URL}/#organization`,
  name: "AZPO Estate",
  alternateName: ["AZPO", "AZPO Group"],
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  image: `${SITE_URL}/img/about/branch/alanya/14.webp`,
  foundingDate: "2003",
  taxID: "1270957690",
  telephone: CONTACTS.phone.replace(/\s/g, ""),
  email: CONTACTS.email,
  areaServed: { "@type": "Country", name: "Turkey" },
  knowsLanguage: ["ru", "en", "tr", "fa"],
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    credentialCategory: "license",
    name: "Taşınmaz Ticareti Yetki Belgesi",
    identifier: "0703734",
    recognizedBy: { "@type": "GovernmentOrganization", name: "T.C. Ticaret Bakanlığı" },
  },
  sameAs: [CONTACTS.instagram, CONTACTS.youtube, CONTACTS.telegram, ...CONTACTS.offices.map((o) => o.yandex)],
  employee: { "@id": `${SITE_URL}/ru/team/rasul-chechen/#person` },
  address: CONTACTS.offices.map((o) => ({
    "@type": "PostalAddress",
    streetAddress: o.address,
    addressLocality: o.cityEn,
    postalCode: OFFICE_GEO[o.id]?.postalCode,
    addressRegion: "Antalya",
    addressCountry: "TR",
  })),
  department: CONTACTS.offices.map((o) => officeLd(o)),
};

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
