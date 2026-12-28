import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GuideView from "@/components/guide-page";
import { GUIDE_SLUGS, type GuideSlug } from "@/lib/guide";
import { guideMetadata } from "@/lib/guide/meta";
import { setLang } from "@/lib/lang";

export function generateStaticParams() {
  return GUIDE_SLUGS.filter(Boolean).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ lang: string; slug: string }> };

const known = (slug: string): GuideSlug | undefined => GUIDE_SLUGS.find((s) => s && s === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  setLang(lang);
  const s = known(slug);
  return s ? guideMetadata(s) : {};
}

export default async function GuideSubpage({ params }: Props) {
  const { lang, slug } = await params;
  setLang(lang);
  const s = known(slug);
  if (!s) notFound();
  return <GuideView slug={s} />;
}
