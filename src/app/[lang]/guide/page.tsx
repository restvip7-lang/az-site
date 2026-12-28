import type { Metadata } from "next";
import GuideView from "@/components/guide-page";
import { guideMetadata } from "@/lib/guide/meta";
import { setLang } from "@/lib/lang";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return guideMetadata("");
}

export default async function GuideHome({ params }: Props) {
  setLang((await params).lang);
  return <GuideView slug="" />;
}
