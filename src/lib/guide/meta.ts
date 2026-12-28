import type { Metadata } from "next";
import { seoFor, withSeo } from "../admin/seo";
import { alternates } from "../i18n";
import { R } from "../routes";
import { guidePage, type GuideSlug } from "./index";

export async function guideMetadata(slug: GuideSlug): Promise<Metadata> {
  const { title, description } = await guidePage(slug);
  const url = R.guidePage(slug);
  return withSeo(
    {
      title: { absolute: title.length > 47 ? title : `${title} | AZPO Estate` },
      description,
      alternates: alternates(url),
      openGraph: { type: "article", title, description, url, images: ["/img/dest/alanya.webp"] },
    },
    await seoFor(url),
  );
}
