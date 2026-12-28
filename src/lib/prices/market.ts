// Official statistics of the Turkish housing market for the price pages. Checked by hand once a quarter: new figures
// come out in the middle of every month (the Central Bank's price index, TÜİK's sales).
import { tr } from "../lang";
import type { Source } from "../legal";

export const MARKET_CHECKED = "2026-12-28";
/** The month the figures are for. */
export const MARKET_MONTH = "2026-11";

export type MarketPlace = "turkey" | "antalya" | "alanya";

/** Homes sold to foreigners by year (TÜİK, by the citizenship in the deed); Antalya is the whole province. */
export const FOREIGN_SALES: Record<MarketPlace, [year: number, n: number][]> = {
  turkey: [[2019, 49_590], [2020, 44_167], [2021, 63_449], [2022, 72_342], [2023, 37_497], [2024, 25_677], [2025, 22_980]],
  antalya: [[2019, 9_295], [2020, 8_033], [2021, 12_895], [2022, 22_656], [2023, 13_065], [2024, 8_453], [2025, 7_237]],
  alanya: [[2019, 5_560], [2020, 4_542], [2021, 7_875], [2022, 14_764], [2023, 8_820], [2024, 6_169], [2025, 4_891]],
};
/** The unfinished year next to the same months of the year before. */
export const FOREIGN_PART = {
  year: 2026,
  months: 11,
  now: { turkey: 19_567, antalya: 6_072, alanya: 4_195 } satisfies Record<MarketPlace, number>,
  before: { turkey: 20_275, antalya: 6_433, alanya: 4_359 } satisfies Record<MarketPlace, number>,
};

/** The Central Bank's price index over a year, %: for the whole country and for the region of Antalya, Burdur and Isparta. */
export const INDEX_YEAR = { turkey: 19.5, antalya: 19.5, real: -8.1 };
/** Lira for one euro, the ECB's monthly average, a year apart. */
const EUR_TRY: [before: number, now: number] = [48.891, 55.729];
const round1 = (n: number) => Math.round(n * 10) / 10;
/** How much the euro grew against the lira, %. */
export const EURO_YEAR = round1((EUR_TRY[1] / EUR_TRY[0] - 1) * 100);
/** The same index for a buyer with euros, %. */
export const INDEX_YEAR_EUR = round1(((1 + INDEX_YEAR.turkey / 100) / (EUR_TRY[1] / EUR_TRY[0]) - 1) * 100);

/** Change of the unfinished year against the same months before, %. */
export const partChange = (p: MarketPlace) => round1((FOREIGN_PART.now[p] / FOREIGN_PART.before[p] - 1) * 100);

export const marketSources = (): Source[] => [
  { name: tr("Центральный банк Турции: индекс цен на жильё, ноябрь 2026", "Central Bank of Türkiye: Residential Property Price Index, November 2026"), url: "https://www.tcmb.gov.tr/wps/wcm/connect/8bbac42a-c854-4c58-8b0c-e7e55c35ec2d/KFE.pdf?MOD=AJPERES&CACHEID=ROOTWORKSPACE-8bbac42a-c854-4c58-8b0c-e7e55c35ec2d-mH5zBrI" },
  { name: tr("Институт статистики Турции (TÜİK): продажи жилья, ноябрь 2026", "Turkish Statistical Institute (TÜİK): house sales, November 2026"), url: "https://veriportali.tuik.gov.tr/tr/press/58349" },
  { name: tr("TÜİK: продажи иностранцам по провинциям и районам", "TÜİK: sales to foreigners by province and district"), url: "https://databrowser2.tuik.gov.tr/#/tr/tuik/TR,DF_YABANCILARA_SATILAR_ILILCE_V3,1.0" },
  { name: tr("Европейский центральный банк: курс лиры к евро", "European Central Bank: euro to lira rate"), url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-try.en.html" },
];
