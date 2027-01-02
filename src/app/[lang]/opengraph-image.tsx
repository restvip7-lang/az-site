import { OG_SIZE, localPhotoDataUrl, ogCard, ogLang } from "@/lib/og";
import { tr, withLang } from "@/lib/lang";

// Default share image of the site (pages without their own): a photo of Istanbul.
export const alt = "AZPO Estate";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default async function OG({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const photo = await localPhotoDataUrl("/img/dest/istanbul.webp", OG_SIZE.width, OG_SIZE.height);
  const jpeg = await withLang(ogLang(lang), () => ogCard({
    photo,
    kicker: tr("Алания · Анталия · Стамбул", "Alanya · Antalya · Istanbul"),
    title: tr("Недвижимость в Турции", "Property in Turkey"),
  }));
  return new Response(jpeg, { headers: { "Content-Type": "image/jpeg" } });
}
