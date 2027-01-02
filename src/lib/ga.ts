// Google Analytics 4 runs only on the international site (azpo.com), never on azpo.ru: for visitors from Russia
// a notice to Roskomnadzor must come first. Languages on one domain (previews, tests): off.
import { hostOf, intlUrl, splitDomains } from "./domains";

/** The counter of the pages in this language, if they have one. */
export const gaId = (lang: string) => (lang !== "ru" && splitDomains() && process.env.NEXT_PUBLIC_GA_ID) || undefined;

/** The same build also answers on test addresses, whose visits must not be counted. */
export const gaHost = (hostname: string) => splitDomains() && hostname === hostOf(intlUrl());
