import { curLang, tr } from "./lang";

// Addresses of the share pictures. Messengers keep a picture by its address: a new design needs a new number.
const V = "v=2";

// The site's default share picture (src/app/[lang]/opengraph-image.tsx). A page that sets its own openGraph
// loses the inherited picture, so pages without a photo of their own name this one.
export const siteOg = () => ({ url: `/${curLang()}/opengraph-image?${V}`, width: 1200, height: 630, alt: tr("AZPO Estate — недвижимость в Турции", "AZPO Estate: property in Turkey") });

/** An object's picture, and a catalogue landing's (src/app/api/og). */
export const objectOg = (id: number, lang: string, alt: string) => ({ url: `/api/og/${lang === "ru" ? "" : lang === "de" ? "de-" : "en-"}${id}.jpg?${V}`, width: 1200, height: 630, alt });
export const landingOg = (path: string, alt: string) => ({ url: `/api/og/landing.jpg?p=${encodeURIComponent(path)}&${V}`, width: 1200, height: 630, alt });

/** The share picture of a page with its own photo. Unsplash originals are over 600 KB, which WhatsApp leaves out. */
export const photoOg = (src: string) => {
  const id = src.match(/^https:\/\/images\.unsplash\.com\/(photo-[A-Za-z0-9-]+)/)?.[1];
  return id ? `/api/og/${id}.jpg` : src;
};
