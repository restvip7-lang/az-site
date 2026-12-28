import { OG_SIZE, localPhotoDataUrl, ogCard } from "@/lib/og";

// Default share image of the site (pages without their own): a photo of Istanbul.
export const alt = "AZPO Estate — недвижимость в Турции";
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default async function OG({ params }: { params: Promise<{ lang: string }> }) {
  const en = (await params).lang === "en";
  const jpeg = await ogCard({
    photo: await localPhotoDataUrl("/img/dest/istanbul.webp", OG_SIZE.width, OG_SIZE.height),
    kicker: en ? "Alanya · Antalya · Istanbul" : "Алания · Анталия · Стамбул",
    title: en ? "Property in Turkey" : "Недвижимость в Турции",
  });
  return new Response(jpeg, { headers: { "Content-Type": "image/jpeg" } });
}
