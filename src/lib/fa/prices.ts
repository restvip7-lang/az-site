// Persian texts of the price pages: the same facts as in prices/ru.ts and prices/en.ts.
import { routes } from "../routes";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR } from "../prices/market";
import type { Cell, PlaceRow, PriceCtx, PriceTexts, SeaRow } from "../prices/index";
import type { PriceCity, PriceSlug } from "../prices/slugs";
import { eur, layoutFa, price, propsN, times } from "./cities";

const R = routes("fa");
const pct = (n: number) => `${Math.abs(n).toLocaleString("en-US")}%`;
const some = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const about = (c: Cell | null) => (c ? `${c.from ? "از" : "حدود"} ${eur(c.eur)}` : null);

const inBoth = (c: PriceCtx, k: "one" | "two", what: string) => {
  const { alanya: a, antalya: b } = c.city;
  return a[k] && b[k] && `${what} معمولاً در آلانیا حدود ${eur(a[k].eur)} و در آنتالیا حدود ${eur(b[k].eur)} است.`;
};
const layouts = (c: PriceCtx) => c.layouts.slice(0, 3).map((r) => `${layoutFa(r.layout)} حدود ${eur(r.median)}`).join("، ");
const spread = (c: PriceCtx) =>
  c.low && c.high && `ارزان‌ترین متر مربع ${c.low.in} است، حدود ${eur(c.low.m2!)}، و گران‌ترین ${c.high.in}، حدود ${eur(c.high.m2!)}: یعنی ${times(c.high.m2!, c.low.m2!)} برابر.`;
const sea = (rows: SeaRow[], where: string) =>
  rows.length > 0 && `${where} هر متر مربع تا 500 متری دریا معمولاً حدود ${eur(rows[0].m2)} و دورتر از 2.5 کیلومتر حدود ${eur(rows[rows.length - 1].m2)} است.`;
const cheapest = (rows: PlaceRow[]) => [...rows].filter((r) => r.one && !r.one.from).sort((a, b) => a.one!.eur - b.one!.eur).slice(0, 3);
const costs = (c: PriceCtx) =>
  c.costs && `علاوه بر قیمت آپارتمان آماده به مبلغ ${eur(c.costs.price)}، حدود ${(Math.round(c.costs.min / 100) * 100).toLocaleString("en-US")} تا ${eur(Math.round(c.costs.max / 100) * 100)} دیگر در نظر بگیرید. این مبلغ شامل 4% عوارض سند تاپو، خدمات ادارهٔ ثبت، مترجم، بیمه و وصل کردن آب و برق است.`;
const falling = () => ({
  q: "قیمت خانه در ترکیه پایین می‌آید؟",
  a: `روی برچسب قیمت نه. طبق شاخص بانک مرکزی ترکیه، خانه در یک سال منتهی به نوامبر 2026 به لیر ${pct(INDEX_YEAR.turkey)} و به یورو حدود ${pct(INDEX_YEAR_EUR)} گران‌تر شد. تورم ترکیه از این بیشتر است؛ پس با حساب تورم قیمت‌ها ${pct(INDEX_YEAR.real)} پایین آمده است. به همین دلیل خبرها هم از رشد می‌گویند و هم از افت.`,
});
const forecast = (c: PriceCtx) => ({
  q: `قیمت ملک در ترکیه در سال ${c.year + 1} چه می‌شود؟`,
  a: "ما پیش‌بینی نمی‌کنیم: هیچ‌کس نرخ آیندهٔ لیر و تورم را نمی‌داند و قیمت بیشتر از همه به آن‌ها بستگی دارد. بازار را خودتان می‌توانید دنبال کنید: بانک مرکزی هر ماه شاخص قیمت خانه و مرکز آمار ترکیه (TÜİK) تعداد فروش را منتشر می‌کند. لینک‌ها و آخرین آمار در بررسی همین صفحه است.",
});
const extra = (c: PriceCtx) => c.costs && { q: "جز قیمت خانه چقدر پول لازم دارم؟", a: `${costs(c)} ماشین حساب راهنمای خریدار مبلغ دقیق را برای قیمت شما نشان می‌دهد. کمیسیون مشاور، مبلمان و مالیات ارزش افزودهٔ سازنده جداگانه حساب می‌شود.` };
const qa = (...x: ({ q: string; a: string } | false | null | undefined | 0 | "")[]) => x.filter((i): i is { q: string; a: string } => !!i && !!i.a);

const method = `
## قیمت‌ها را چگونه حساب می‌کنیم

- **قیمت معمول** وسط بازه است: نیمی از این آپارتمان‌ها ارزان‌تر و نیمی گران‌تر است. یک آپارتمان گران آن را تغییر نمی‌دهد.
- **میانگین قیمت هر متر مربع** برای آپارتمان‌های آماده با یک قیمت حساب می‌شود. پروژه‌های سازندگان در آن نیست.
- **قیمت «از»** در پروژه، قیمت کوچک‌ترین آپارتمان مجتمع است.
- قیمت‌های دلاری با نرخ بانک مرکزی اروپا به یورو تبدیل می‌شود.
- این‌ها قیمت‌های پیشنهادی کاتالوگ AZPO است. قیمت نهایی با فروشنده توافق می‌شود.
- خط تیره یعنی تعداد پیشنهادها برای محاسبه کم است.
`;

const costPart = (c: PriceCtx) => c.costs && `
## چه مبلغی به قیمت اضافه می‌شود

${costs(c)}

پس از آن شارژ ماهانهٔ نگهداری ساختمان (آیدات) و مالیات سالانهٔ ملک را می‌پردازید.

[هزینه‌ها را حساب کنید](${R.guidePage("costs")}#calc) · [آیدات و قبض‌ها](${R.guidePage("aidat")}) · [مالیات‌ها](${R.guidePage("taxes")})
`;

const home: PriceTexts = (c) => {
  const { alanya: a, antalya: b } = c.city;
  const second = a.one && a.two && !a.two.from && a.two.eur - a.one.eur;
  const houses = c.places.filter((p) => p.house).map((p) => `${p.in} حدود ${eur(p.house!)}`);
  const low = [...cheapest(c.places), ...c.places.filter((p) => p.one?.from)].slice(0, 3);
  return {
    title: `قیمت خانه در ترکیه ${c.year} | آپارتمان، ویلا و هر متر مربع`,
    description: `قیمت خانه در ترکیه به یورو و دلار: شهرها، محله‌ها، یک‌خوابه، دوخوابه، ویلا و هر متر مربع. ببینید با بودجهٔ شما چه می‌شود خرید و بازار ${c.year} چه تغییری کرده است.`,
    h1: "قیمت خانه در ترکیه",
    lead: some(
      c.median && `آپارتمان آماده معمولاً حدود ${eur(c.median)} است.`,
      inBoth(c, "one", "آپارتمان یک‌خوابه (‎1+1)"),
      `قیمت‌ها از کاتالوگ AZPO در تاریخ ${c.date} حساب شده و همراه آن تغییر می‌کند.`,
    ),
    body: `
## قیمت به چه چیزی بستگی دارد

- **شهر و محله.** ${some(a.m2 && b.m2 && `میانگین هر متر مربع در آنتالیا ${eur(b.m2)} و در آلانیا ${eur(a.m2)} است.`, "داخل شهر تفاوت محله‌ها ممکن است از این هم بیشتر باشد.")}
- **دریا.** ${some(sea(c.sea.antalya, "در آنتالیا"), sea(c.sea.alanya, "در آلانیا")) || "هر چه ساحل نزدیک‌تر باشد، متر مربع گران‌تر است."}
- **اتاق خواب دوم.** ${second ? `در آلانیا تفاوت یک‌خوابه و دوخوابهٔ معمولی حدود ${eur(second)} است.` : "هر چه آپارتمان بزرگ‌تر باشد، هر متر مربع آن ارزان‌تر است."}
- **مجتمع.** استخر، نگهبانی و باشگاه هم قیمت را بالا می‌برد و هم شارژ ماهانه را.
- **آماده یا در حال ساخت.** سازنده قیمت «از» می‌دهد که برای کوچک‌ترین آپارتمان مجتمع است. آن را نمی‌توان با دوخوابهٔ آماده مقایسه کرد.

[محله‌های آنتالیا روی نقشه](${R.areas}) · [قیمت خانه در محله‌های آلانیا](${R.pricesCity("alanya")}) · [قیمت خانه در محله‌های آنتالیا](${R.pricesCity("antalya")})
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: "قیمت آپارتمان در ترکیه چقدر است؟",
        a: some(
          `در تاریخ ${c.date} آپارتمان آماده در کاتالوگ AZPO معمولاً حدود ${eur(c.median)} است.`,
          c.range && `قیمت هشت آپارتمان از هر ده آپارتمان بین ${eur(c.range[0])} و ${eur(c.range[1])} است.`,
          c.flats.avgM2 && `میانگین قیمت هر متر مربع ${eur(c.flats.avgM2)} است.`,
        ),
      },
      {
        q: "قیمت آپارتمان یک‌خوابه و دوخوابه چقدر است؟",
        a: some("در ترکیه یک‌خوابه را ‎1+1 (یک اتاق خواب و پذیرایی با آشپزخانه) و دوخوابه را ‎2+1 می‌نویسند.", inBoth(c, "one", "یک‌خوابه"), inBoth(c, "two", "دوخوابه")),
      },
      c.houses && {
        q: "قیمت ویلا و خانهٔ مستقل در ترکیه چقدر است؟",
        a: some(`قیمت معمول ویلا و خانه در کاتالوگ ما الان حدود ${eur(c.houses.middle)} است و ارزان‌ترین آن‌ها از ${price(c.houses.from)} شروع می‌شود.`, houses.length > 1 && `به تفکیک شهر: ${houses.join("، ")}.`),
      },
      low.length > 1 && {
        q: "ارزان‌ترین آپارتمان‌های ترکیه کجاست؟",
        a: some(`از نظر قیمت معمول یک‌خوابه: ${low.map((p) => `${p.in} ${about(p.one)}`).join("، ")}.`, low.some((p) => p.one!.from) && "قیمت‌های «از» برای مجتمع‌های در حال ساخت است."),
      },
      extra(c),
      falling(),
      forecast(c),
      {
        q: "برای اقامت و شهروندی ترکیه خانه باید چه قیمتی داشته باشد؟",
        a: `برای اقامت، خانه باید در سند تاپو حداقل 200,000 دلار باشد و برای شهروندی 400,000 دلار. در کاتالوگ AZPO ${propsN(c.permit)} از 200,000 دلار و ${propsN(c.citizen)} از 400,000 دلار هست. جز قیمت شرایط دیگری هم هست که پیش از بیعانه بررسی می‌کنیم.`,
      },
    ),
  };
};

const CITY: Record<PriceCity, { name: string; meter: string }> = {
  alanya: { name: "آلانیا", meter: "mahmutlar" },
  antalya: { name: "آنتالیا", meter: "konyaalti" },
};

const city = (slug: PriceCity): PriceTexts => (c) => {
  const { name, meter } = CITY[slug];
  const row = c.city[slug];
  const other = c.city[slug === "alanya" ? "antalya" : "alanya"];
  const share = FOREIGN_PART.now.alanya / FOREIGN_PART.now.turkey;
  const low = cheapest(c.places);
  const known = c.places.find((p) => p.key === meter);
  return {
    title: `قیمت خانه در ${name} ${c.year} | محله‌ها و هر متر مربع`,
    description: `قیمت خانه در ${name} به یورو و دلار: محله‌ها، یک‌خوابه و دوخوابه، ویلا، هر متر مربع و کنار دریا. ببینید با بودجهٔ شما چه می‌شود خرید. به‌روز برای ${c.year}.`,
    h1: `قیمت خانه در ${name}`,
    lead: some(
      c.layouts.length > 0 && `قیمت‌های معمول: ${layouts(c)}.`,
      row.m2 && `میانگین هر متر مربع ${eur(row.m2)} است.`,
      `قیمت‌ها از کاتالوگ AZPO در تاریخ ${c.date} حساب شده و همراه آن تغییر می‌کند.`,
    ),
    body: `
## کجا ارزان‌تر و کجا گران‌تر است

${some(spread(c), low.length > 1 && `ارزان‌ترین یک‌خوابه‌های معمولی: ${low.map((p) => `${p.in} حدود ${eur(p.one!.eur)}`).join("، ")}.`)}

${row.m2 && other.m2 ? `برای مقایسه، میانگین هر متر مربع در ${CITY[slug === "alanya" ? "antalya" : "alanya"].name} ${eur(other.m2)} است. ` : ""}${slug === "alanya"
  ? `آلانیا محبوب‌ترین جا بین خریداران خارجی هم هست: در ${FOREIGN_PART.months} ماه اول سال ${FOREIGN_PART.year}، ${Math.round(share * 100)}% همهٔ خانه‌های فروخته‌شده به خارجی‌ها در ترکیه در آلانیا بود.`
  : "لارا و آلتین‌تاش را جدا از شهرداری‌هایشان حساب می‌کنیم: قیمت آن‌ها با محله‌های همسایه فرق محسوسی دارد."}

${slug === "antalya" ? `[محله‌های آنتالیا روی نقشه](${R.areas}) · ` : ""}[همهٔ آپارتمان‌های ${name}](/fa/turkey/${slug}/sale/apartments/)

## خانهٔ کنار دریا چقدر گران‌تر است

${sea(c.sea[slug], `در ${name}`) || "هر چه ساحل نزدیک‌تر باشد، متر مربع گران‌تر است."} پیش از خرید فاصله را روی نقشه ببینید: در آگهی‌ها اغلب فاصلهٔ مستقیم نوشته می‌شود و مسیر پیاده ممکن است طولانی‌تر باشد.
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: `قیمت آپارتمان در ${name} چقدر است؟`,
        a: some(
          `در تاریخ ${c.date} آپارتمان آماده در ${name} معمولاً حدود ${eur(c.median)} است.`,
          c.layouts.length > 0 && `به تفکیک تعداد خواب: ${layouts(c)}.`,
          c.range && `قیمت هشت آپارتمان از هر ده آپارتمان بین ${eur(c.range[0])} و ${eur(c.range[1])} است.`,
        ),
      },
      known?.m2 && {
        q: `قیمت هر متر مربع ${known.in} چقدر است؟`,
        a: some(`حدود ${eur(known.m2)} در آپارتمان‌های آماده.`, row.m2 && `میانگین ${name} ${eur(row.m2)} است.`, known.one && !known.one.from && `یک‌خوابهٔ معمولی ${known.in} حدود ${eur(known.one.eur)} است.`),
      },
      c.houses && {
        q: `قیمت ویلا و خانهٔ مستقل در ${name} چقدر است؟`,
        a: `قیمت معمول حدود ${eur(c.houses.middle)} است و ارزان‌ترین آن‌ها از ${price(c.houses.from)} شروع می‌شود. الان در کاتالوگ ${propsN(c.houses.n)} هست.`,
      },
      low.length > 1 && { q: `ارزان‌ترین آپارتمان‌های ${name} کجاست؟`, a: `از نظر قیمت معمول یک‌خوابه: ${low.map((p) => `${p.in} حدود ${eur(p.one!.eur)}`).join("، ")}. ${some(spread(c))}` },
      c.sea[slug].length > 0 && { q: `آپارتمان کنار دریا در ${name} چقدر گران‌تر است؟`, a: `${some(sea(c.sea[slug], `در ${name}`))} یعنی هر متر مربع ${times(c.sea[slug][0].m2, c.sea[slug][c.sea[slug].length - 1].m2)} برابر است. فاصله را از روی آگهی‌ها حساب می‌کنیم.` },
      extra(c),
      {
        q: `می‌توان در ${name} با کمتر از 100,000 یورو آپارتمان خرید؟`,
        a: `بله. الان ${propsN(c.upTo(100_000))} تا 100,000 یورو و ${c.upTo(150_000).toLocaleString("en-US")} مورد تا 150,000 یورو هست. این قیمت اقامت نمی‌دهد: برای آن حداقل 200,000 دلار در سند تاپو لازم است.`,
      },
      {
        q: `قیمت خانه در ${name} در یک سال چه تغییری کرد؟`,
        a: `بانک مرکزی ترکیه آنتالیا را همراه با استان‌های همسایه، بوردور و اسپارتا، حساب می‌کند. در یک سال منتهی به نوامبر 2026 خانه در آن‌جا به لیر ${pct(INDEX_YEAR.antalya)} گران‌تر شد. یورو در همین مدت ${pct(EURO_YEAR)} در برابر لیر بالا رفت، پس رشد به یورو حدود ${pct(INDEX_YEAR_EUR)} است.`,
      },
    ),
  };
};

export const FA_PRICES: Record<PriceSlug, PriceTexts> = { "": home, alanya: city("alanya"), antalya: city("antalya") };
