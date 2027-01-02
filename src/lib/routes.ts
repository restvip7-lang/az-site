import { curLang, type Lang } from "./lang";

/** Static page URLs of a language. All section URLs end with a slash (next.config trailingSlash). */
export function routes(lang: Lang) {
  const p = `/${lang}`;
  return {
    home: `${p}/`,
    catalog: `${p}/turkey/`,
    sale: `${p}/turkey/sale/`,
    complexes: `${p}/turkey/sale/complexes/`,
    services: `${p}/services/`,
    service: (slug: string) => `${p}/services/${slug}/`,
    about: `${p}/about/`,
    team: `${p}/team/`,
    member: (slug: string) => `${p}/team/${slug}/`,
    reviews: `${p}/reviews/`,
    blog: `${p}/blog/`,
    areas: `${p}/blog/area-guides/antalya/`,
    area: (slug: string) => `${p}/blog/area-guides/${slug}/`,
    contacts: `${p}/contacts/`,
    office: (id: string) => `${p}/contacts/${id}/`,
    favorites: `${p}/favorites/`,
    alerts: `${p}/alerts/`,
    privacy: `${p}/privacy/`,
    search: `${p}/search/`,
    transfer: `${p}/transfer/`,
    faq: `${p}/faq/`,
    kazakhstan: `${p}/kazakhstan/`,
    germany: `${p}/germany/`,
    guide: `${p}/guide/`,
    guidePage: (slug: string) => (slug ? `${p}/guide/${slug}/` : `${p}/guide/`),
    prices: `${p}/prices/`,
    pricesCity: (slug: string) => (slug ? `${p}/prices/${slug}/` : `${p}/prices/`),
    careers: `${p}/careers/`,
    vacancy: (slug: string) => `${p}/careers/${slug}/`,
    careersConsent: `${p}/careers/consent/`,
  };
}

/** URLs in the language of the page being rendered (server components); client components use routes(useLang()). */
export const R = new Proxy({} as ReturnType<typeof routes>, {
  get: (_, key: string) => routes(curLang())[key as keyof ReturnType<typeof routes>],
});
