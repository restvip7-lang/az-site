// Which domain serves which language. azpo.ru is the Russian site; every other language lives on the
// international domain (azpo.com/en/, later /de/, /tr/ …): one app, one admin, one database.
// NEXT_PUBLIC_SITE_URL_INTL unset, or equal to the Russian URL, keeps all languages on one domain.
// Functions rather than constants, so tests can switch the setting; Next still inlines the values at build.
const clean = (u: string | undefined) => (u ? u.replace(/\/$/, "") : undefined);

export const ruUrl = () => clean(process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL) ?? "https://azpo-site.vercel.app";
export const intlUrl = () => clean(process.env.NEXT_PUBLIC_SITE_URL_INTL) ?? ruUrl();
export const splitDomains = () => intlUrl() !== ruUrl();

/** The site address of a language: "ru" → https://azpo.ru, any other → https://azpo.com. */
export const baseFor = (lang: string) => (lang === "ru" ? ruUrl() : intlUrl());
export const hostOf = (url: string) => new URL(url).hostname;

/** "/en/turkey/" → "en"; paths without a language prefix → undefined. */
export const langOfPath = (path: string) => /^\/([a-z]{2})(?=\/|$)/.exec(path)?.[1];

/** A site path on the domain of its language: "/en/turkey/" → "https://azpo.com/en/turkey/". */
export const absUrl = (path: string) => `${baseFor(langOfPath(path) ?? "ru")}${path}`;

/** A link or redirect target: absolute when the languages live on two domains, the plain path otherwise. */
export const hrefFor = (path: string) => (splitDomains() && path.startsWith("/") ? absUrl(path) : path);
