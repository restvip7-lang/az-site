import { getAllProperties, getPropertyDetails, nearLabel } from "@/lib/api";
import { objectH1, typeOf } from "@/components/ObjectPage";
import { perEur } from "@/lib/guide";
import { curLang, notRu, tr, withLang } from "@/lib/lang";
import { cardPath, roomsLabel } from "@/lib/paths";
import { objectPdf } from "@/lib/pdf/object-pdf";
import { absUrl } from "@/lib/site";

// The presentation of an object: /api/pdf/1046.pdf, in other languages /api/pdf/en-1046.pdf.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const plain = (status: number, text: string) => new Response(text, { status, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

/** One document at a time: each holds several photos in memory, and the server is small. */
let line: Promise<unknown> = Promise.resolve();
let waiting = 0;
const MAX_WAITING = 8;
function inTurn<T>(job: () => Promise<T>): Promise<T> {
  waiting++;
  const run = line.then(job, job).finally(() => { waiting--; });
  line = run.catch(() => {});
  return run;
}

async function make(id: number) {
  const d = await getPropertyDetails(id);
  if (!d || d.sold) return null;
  const listed = (await getAllProperties()).find((x) => x.id === d.property.id);
  const p = { ...d.property, priceEur: listed?.priceEur ?? null };
  const t = typeOf(p);
  const m2 = tr("м²", "m²");
  const facts = ([
    [tr("Планировка", "Layout"), roomsLabel(p) || null],
    [tr("Площадь", "Area"), p.area ? `${p.areaMax ? `${p.area}–${p.areaMax}` : p.area} ${m2}` : null],
    ...d.facts.filter(([k]) => k !== tr("Рассрочка", "Instalments") && k !== tr("Планировки", "Layouts")),
    [tr("Санузлы", "Bathrooms"), p.bathrooms ? (p.bathroomsMax ? `${p.bathrooms}–${p.bathroomsMax}` : String(p.bathrooms)) : null],
    [tr("Тип", "Type"), t?.sg ?? null],
  ] as [string, string | null][]).filter((f): f is [string, string] => !!f[1]);
  return objectPdf({
    p, facts,
    tiles: [tr("Планировка", "Layout"), tr("Площадь", "Area"), tr("Этаж", "Floor"), nearLabel("sea"), tr("Год сдачи", "Completion"), tr("Год постройки", "Year built"), tr("Мебель", "Furniture"), tr("Санузлы", "Bathrooms")],
    title: objectH1(p),
    url: absUrl(cardPath(p)),
    description: d.description,
    features: d.features,
    near: d.near,
    aidat: d.aidat,
    costs: p.isProject || !!t?.residential,
    isNew: p.isProject || p.tags.includes("Новостройка"),
    perEur: (await perEur()).rates,
  });
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const [, lang, id] = (await params).file.match(/^(?:(en|fa|de)-)?(\d{1,7})\.pdf$/) ?? [];
  if (!id) return plain(404, "Not found");
  if (waiting >= MAX_WAITING) return plain(503, "Busy, try again in a minute");
  return withLang(lang, async () => {
    const pdf = await inTurn(() => make(Number(id)));
    if (!pdf) return plain(404, "Not found");
    return new Response(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="AZPO-ID${id}${notRu() ? `-${curLang()}` : ""}.pdf"`,
        "Cache-Control": "public, max-age=600",
        "X-Robots-Tag": "noindex",
      },
    });
  });
}
