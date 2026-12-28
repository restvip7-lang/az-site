import type { Metadata } from "next";
import PricesPage, { pricesMetadata } from "@/components/prices-page";
import { setLang } from "@/lib/lang";

export const revalidate = 600;

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  setLang((await params).lang);
  return pricesMetadata("");
}

export default async function Prices({ params }: Props) {
  setLang((await params).lang);
  return <PricesPage slug="" />;
}
