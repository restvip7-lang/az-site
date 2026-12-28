import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PricesPage, { pricesMetadata } from "@/components/prices-page";
import { setLang } from "@/lib/lang";
import { PRICE_CITIES, isPriceCity } from "@/lib/prices";

export const revalidate = 600;

export function generateStaticParams() {
  return PRICE_CITIES.map((city) => ({ city }));
}

type Props = { params: Promise<{ lang: string; city: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, city } = await params;
  setLang(lang);
  return isPriceCity(city) ? pricesMetadata(city) : {};
}

export default async function CityPrices({ params }: Props) {
  const { lang, city } = await params;
  setLang(lang);
  if (!isPriceCity(city)) notFound();
  return <PricesPage slug={city} />;
}
