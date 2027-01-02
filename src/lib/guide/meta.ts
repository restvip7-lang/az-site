import type { Metadata } from "next";
import { seoFor, withSeo } from "../admin/seo";
import { alternates } from "../i18n";
import { R } from "../routes";
import { isFaSlug } from "./fa-slugs";
import { guidePage, type AnyGuideSlug } from "./index";

export async function guideMetadata(slug: AnyGuideSlug): Promise<Metadata> {
  const { title, description, image } = await guidePage(slug);
  const url = R.guidePage(slug);
  return withSeo(
    {
      title: { absolute: title.length > 47 ? title : `${title} | AZPO Estate` },
      description,
      alternates: isFaSlug(slug) ? alternates(url, ["fa"]) : alternates(url),
      openGraph: { type: "article", title, description, url, images: [image?.src ?? "/img/dest/alanya.webp"] },
    },
    await seoFor(url),
  );
}
