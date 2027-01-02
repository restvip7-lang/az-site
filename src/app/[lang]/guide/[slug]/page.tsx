import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideView from "@/components/guide-page";
import Iranians from "@/components/iranians";
import { GUIDE_SLUGS, type AnyGuideSlug } from "@/lib/guide";
import { FA_SLUGS, isFaSlug } from "@/lib/guide/fa-slugs";
import { guideMetadata } from "@/lib/guide/meta";
import { setLang } from "@/lib/lang";

/** Prices and rates in the texts are renewed without a deploy. */
export const revalidate = 600;

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return [...GUIDE_SLUGS.filter(Boolean), ...(params.lang === "fa" ? FA_SLUGS : [])].map((slug) => ({ slug }));
}

type Props = { params: Promise<{ lang: string; slug: string }> };

const known = (lang: string, slug: string): AnyGuideSlug | undefined =>
  isFaSlug(slug) ? (lang === "fa" ? slug : undefined) : GUIDE_SLUGS.find((s) => s && s === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  setLang(lang);
  const s = known(lang, slug);
  return s ? guideMetadata(s) : {};
}

export default async function GuideSubpage({ params }: Props) {
  const { lang, slug } = await params;
  setLang(lang);
  const s = known(lang, slug);
  if (!s) notFound();
  return s === "iranians" ? <Iranians /> : <GuideView slug={s} />;
}
