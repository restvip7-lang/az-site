// Names of the costs of a purchase: the calculator of the guide, the object page and the PDF use the same ones.
import type { CostKey } from "./costs";

type Pair = [ru: string, en: string];
export const COST_NAMES: Record<CostKey, { name: Pair; note: Pair }> = {
  deed: { name: ["Сбор за ТАПУ", "Title deed fee"], note: ["от цены в договоре", "of the price in the deed"] },
  office: { name: ["Услуги кадастра", "Land registry service"], note: ["тариф 2026 года для сделки с иностранцем", "2026 tariff for a deal with a foreigner"] },
  certificate: { name: ["Справка об обмене валюты", "Currency exchange certificate"], note: ["зависит от банка", "depends on the bank"] },
  translator: { name: ["Переводчик на сделке", "Interpreter at the signing"], note: ["присяжный, если вы не говорите по-турецки", "sworn, if you do not speak Turkish"] },
  papers: { name: ["Перевод паспорта", "Passport translation"], note: ["с заверением у нотариуса", "certified by a notary"] },
  dask: { name: ["Страховка DASK", "DASK insurance"], note: ["на год, зависит от площади и района", "for a year, depends on the area and the district"] },
  utilities: { name: ["Вода и электричество", "Water and electricity"], note: ["договоры на ваше имя", "contracts in your name"] },
  iskan: { name: ["Искан", "Occupancy permit (iskan)"], note: ["ноль, если застройщик включил его в цену", "zero if the developer included it in the price"] },
  proxy: { name: ["Доверенность", "Power of attorney"], note: ["нотариус и перевод", "notary and translation"] },
  valuation: { name: ["Отчёт об оценке", "Valuation report"], note: ["нужен для гражданства", "needed for citizenship"] },
};
