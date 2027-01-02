// Open Graph images: Lato for Cyrillic text (next/og needs TTF, not WOFF2) and JPEG output
// (spec: 1200×630, JPEG up to 300 KB).
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { mediaFile, unsplashFile } from "@/lib/admin/storage";
import { ESTATE, ESTATE_TRANSFORM, MARK_BAR, MARK_BASE, WORD } from "@/lib/logo-paths";

/** next/og can't set Persian text, so its pictures carry the English one. */
export const ogLang = (lang: string) => (lang === "fa" ? "en" : lang);

export const OG_SIZE = { width: 1200, height: 630 };
/** Width of the text: the middle square (630) with a margin. */
const OG_SAFE = 590;

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 900; style: "normal" }[]> | null = null;
function ogFonts() {
  fonts ??= Promise.all(
    ([["Regular", 400], ["Black", 900]] as const).map(async ([file, weight]) => ({
      name: "Lato",
      data: await readFile(join(process.cwd(), "src/fonts/og", `Lato-${file}.ttf`)),
      weight,
      style: "normal" as const,
    })),
  );
  return fonts;
}

const cover = (input: Buffer, width: number, height: number) =>
  sharp(input).rotate().resize(width, height, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer();
const asDataUrl = async (input: Buffer, width: number, height: number) =>
  `data:image/jpeg;base64,${(await cover(input, width, height)).toString("base64")}`;

/** The original of a photo: from our media folder or our copy of an Unsplash photo, otherwise by its address. */
async function original(url: string) {
  const file = mediaFile(url) ?? unsplashFile(url);
  const own = file && (await readFile(file).catch(() => null));
  if (own) return own;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** A remote photo as a JPEG data URL sized for the image, or null when it can't be loaded. */
export async function photoDataUrl(url: string | undefined, width: number, height: number) {
  if (!url) return null;
  try {
    return await asDataUrl(await original(url), width, height);
  } catch {
    return null;
  }
}

/** A photo alone as a share picture, or null when it can't be loaded. */
export async function ogPhoto(url: string) {
  try {
    return new Uint8Array(await cover(await original(url), OG_SIZE.width, OG_SIZE.height));
  } catch {
    return null;
  }
}

/** A photo from /public (e.g. "/img/dest/alanya.webp") as a JPEG data URL. */
export async function localPhotoDataUrl(publicPath: string, width: number, height: number) {
  try {
    return await asDataUrl(await readFile(join(process.cwd(), "public", publicPath)), width, height);
  } catch {
    return null;
  }
}

/** The AZPO Estate logo from the brand book, white and sky blue. */
function OgLogo({ height }: { height: number }) {
  return (
    <svg width={(height * 3478) / 875} height={height} viewBox="60 58 3478 875">
      <path d={MARK_BAR} fill="white" />
      <path d={MARK_BASE} fill="#3fb9e7" />
      {WORD.map(([v, kind]) => (kind === "d" ? <path key={v} d={v} fill="white" /> : <polygon key={v} points={v} fill="white" />))}
      <g transform={ESTATE_TRANSFORM}>
        {ESTATE.map((d) => <path key={d} d={d} fill="white" />)}
      </g>
    </svg>
  );
}

type Card = { photo: string | null; kicker: string; title: string; badge?: string };

/**
 * The share picture: a photo, the logo on a tab above, the title and the price below. WhatsApp and Telegram cut
 * the sides off in small previews, down to the middle square, so everything written stays inside it.
 */
export async function ogCard({ photo, kicker, title, badge }: Card) {
  const { width, height } = OG_SIZE;
  const png = await new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#2e5a90", fontFamily: "Lato", color: "white" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og renders plain <img> */}
        {photo && <img src={photo} width={width} height={height} style={{ position: "absolute", left: 0, top: 0 }} alt="" />}
        <div style={{ position: "absolute", left: 0, top: 0, width, height, backgroundImage: "linear-gradient(180deg, rgba(31,68,114,0) 42%, rgba(31,68,114,0.86) 66%, rgba(31,68,114,0.97) 100%)" }} />
        <div style={{ position: "absolute", left: 425, top: 0, width: 350, height: 100, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ position: "absolute", left: 0, top: -20, width: 350, height: 120, background: "#2e5a90", transform: "skewX(-14deg)" }} />
          <OgLogo height={54} />
        </div>
        <div style={{ position: "absolute", left: (width - OG_SAFE) / 2, bottom: 38, width: OG_SAFE, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontSize: 22, color: "#a5def5", fontWeight: 900, letterSpacing: 2, textTransform: "uppercase", textWrap: "balance" }}>{kicker}</div>
          <div style={{ marginTop: 8, fontSize: title.length <= 20 ? 54 : title.length <= 26 ? 46 : 42, fontWeight: 900, lineHeight: 1.1, textWrap: "balance" }}>{title}</div>
          {badge && <div style={{ marginTop: 18, background: "white", color: "#2e5a90", borderRadius: 999, padding: "8px 32px", fontSize: badge.length > 16 ? 34 : 46, fontWeight: 900 }}>{badge}</div>}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await ogFonts() },
  ).arrayBuffer();
  return new Uint8Array(await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer());
}
