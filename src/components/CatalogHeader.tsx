
export const DEST_IMG: Record<string, string> = {
  alanya: "/img/dest/alanya.webp",
  antalya: "/img/dest/antalya.webp",
  istanbul: "/img/dest/istanbul.webp",
  fethiye: "/img/dest/fethiye.webp",
  belek: "/img/dest/belek.webp",
  mersin: "/img/dest/mersin.webp",
  bodrum: "/img/dest/bodrum.webp",
};

/**
 * Landing header as on azpo.ru: a plain H1 on the page background. The lead paragraph (SEO text that azpo.ru
 * does not have) sits under it in a quieter size. `img` and `eyebrow` are accepted for older call sites.
 */
export default function CatalogHeader({ title, sub, eyebrow }: { title: string; sub?: string; img?: string; eyebrow?: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-balance text-2xl font-bold leading-tight text-ink sm:text-[30px]">{title}</h1>
      {eyebrow && <p className="sr-only">{eyebrow}</p>}
      {sub && <p className="mt-3 max-w-4xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-[15px]">{sub}</p>}
    </header>
  );
}
