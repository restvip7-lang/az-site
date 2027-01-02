// Persian texts of the price pages: the same facts as in prices/ru.ts and prices/en.ts.
import { routes } from "../routes";
import { EURO_YEAR, FOREIGN_PART, INDEX_YEAR, INDEX_YEAR_EUR } from "../prices/market";
import type { Cell, PlaceRow, PriceCtx, PriceTexts, SeaRow } from "../prices/index";
import type { PriceCity, PriceSlug } from "../prices/slugs";
import { eur, layoutFa, price, propsN, times } from "./cities";

const R = routes("fa");
const pct = (n: number) => `${Math.abs(n).toLocaleString("en-US")}٪`;
const some = (...x: (string | false | null | undefined | 0)[]) => x.filter(Boolean).join(" ");
const about = (c: Cell | null) => (c ? `${c.from ? "از" : "حدود"} ${eur(c.eur)}` : null);

const inBoth = (c: PriceCtx, k: "one" | "two", what: string) => {
  const { alanya: a, antalya: b } = c.city;
  return a[k] && b[k] && `میانهٔ قیمت ${what} در آلانیا حدود ${eur(a[k].eur)} و در آنتالیا حدود ${eur(b[k].eur)} است.`;
};
const layouts = (c: PriceCtx) => c.layouts.slice(0, 3).map((r) => `${layoutFa(r.layout)} حدود ${eur(r.median)}`).join("، ");
const spread = (c: PriceCtx) =>
  c.low && c.high && `ارزان‌ترین متر مربع ${c.low.in} است، حدود ${eur(c.low.m2!)}، و گران‌ترین ${c.high.in}، حدود ${eur(c.high.m2!)}: یعنی ${times(c.high.m2!, c.low.m2!)} برابر.`;
const sea = (rows: SeaRow[], where: string) =>
  rows.length > 0 && `${where} میانهٔ قیمت هر متر مربع تا 500 متری دریا حدود ${eur(rows[0].m2)} و دورتر از 2.5 کیلومتر حدود ${eur(rows[rows.length - 1].m2)} است.`;
const cheapest = (rows: PlaceRow[]) => [...rows].filter((r) => r.one && !r.one.from).sort((a, b) => a.one!.eur - b.one!.eur).slice(0, 3);
const costs = (c: PriceCtx) =>
  c.costs && `جدا از قیمت آپارتمان آماده به مبلغ ${eur(c.costs.price)}، حدود ${(Math.round(c.costs.min / 100) * 100).toLocaleString("en-US")} تا ${eur(Math.round(c.costs.max / 100) * 100)} دیگر در نظر بگیرید. این مبلغ شامل 4٪ عوارض انتقال سند (تاپو)، خدمات ادارهٔ ثبت، مترجم، بیمه و انشعاب آب و برق است.`;
const falling = () => ({
  q: "آیا قیمت خانه در ترکیه در حال کاهش است؟",
  a: `در ظاهر خیر. طبق شاخص بانک مرکزی ترکیه، قیمت خانه در یک سال منتهی به نوامبر 2026 به لیر ${pct(INDEX_YEAR.turkey)} و به یورو حدود ${pct(INDEX_YEAR_EUR)} افزایش داشته است. تورم ترکیه از این رقم بیشتر است؛ بنابراین با احتساب تورم، قیمت‌ها ${pct(INDEX_YEAR.real)} کاهش یافته است. به همین دلیل اخبار هم از رشد می‌گویند و هم از افت.`,
});
const forecast = (c: PriceCtx) => ({
  q: `قیمت ملک در ترکیه در سال ${c.year + 1} چه تغییری می‌کند؟`,
  a: "ما پیش‌بینی نمی‌کنیم: هیچ‌کس نرخ آیندهٔ لیر و تورم را نمی‌داند و قیمت‌ها بیش از همه به این دو بستگی دارد. بازار را خودتان می‌توانید دنبال کنید: بانک مرکزی هر ماه شاخص قیمت مسکن و مؤسسهٔ آمار ترکیه (TÜİK) تعداد فروش را منتشر می‌کند. لینک‌ها و آخرین آمار در بخش بررسی بازار همین صفحه آمده است.",
});
const extra = (c: PriceCtx) => c.costs && { q: "جدا از قیمت خانه چقدر پول لازم است؟", a: `${costs(c)} ماشین‌حساب هزینه‌ها در راهنمای خرید ملک مبلغ دقیق را برای قیمت موردنظر شما نشان می‌دهد. کمیسیون آژانس املاک، مبلمان و مالیات بر ارزش افزودهٔ سازنده جداگانه محاسبه می‌شود.` };
const qa = (...x: ({ q: string; a: string } | false | null | undefined | 0 | "")[]) => x.filter((i): i is { q: string; a: string } => !!i && !!i.a);

const method = `
## قیمت‌ها را چگونه محاسبه می‌کنیم

- **میانهٔ قیمت** عددی است که نیمی از آپارتمان‌ها از آن ارزان‌تر و نیمی گران‌ترند. یک آپارتمان بسیار گران آن را تغییر نمی‌دهد.
- **میانگین قیمت هر متر مربع** برای آپارتمان‌های آمادهٔ دارای قیمت مشخص محاسبه می‌شود و پروژه‌های سازندگان را شامل نمی‌شود.
- **قیمت «از»** در هر پروژه، قیمت کوچک‌ترین آپارتمان مجتمع است.
- قیمت‌های دلاری با نرخ بانک مرکزی اروپا به یورو تبدیل می‌شود.
- این‌ها قیمت‌های پیشنهادی فهرست املاک AZPO است. قیمت نهایی با فروشنده توافق می‌شود.
- خط تیره یعنی تعداد آگهی‌ها هنوز برای محاسبه کافی نیست.
`;

const costPart = (c: PriceCtx) => c.costs && `
## چه مبلغی به قیمت اضافه می‌شود

${costs(c)}

پس از خرید، شارژ ماهانهٔ ساختمان (آیدات) و مالیات سالانهٔ ملک را می‌پردازید.

[محاسبهٔ هزینه‌ها](${R.guidePage("costs")}#calc) · [شارژ ماهانه و قبض‌ها](${R.guidePage("aidat")}) · [مالیات‌ها](${R.guidePage("taxes")})
`;

const home: PriceTexts = (c) => {
  const { alanya: a, antalya: b } = c.city;
  const second = a.one && a.two && !a.two.from && a.two.eur - a.one.eur;
  const houses = c.places.filter((p) => p.house).map((p) => `${p.in} حدود ${eur(p.house!)}`);
  const low = [...cheapest(c.places), ...c.places.filter((p) => p.one?.from)].slice(0, 3);
  return {
    title: `قیمت خانه در ترکیه ${c.year} | آپارتمان، ویلا و هر متر مربع`,
    description: `قیمت خانه در ترکیه به یورو و دلار: شهرها، محله‌ها، یک‌خوابه، دوخوابه، ویلا و هر متر مربع. ببینید با بودجهٔ خود چه ملکی می‌توانید بخرید و بازار ${c.year} چه تغییری کرده است.`,
    h1: "قیمت خانه در ترکیه",
    lead: some(
      c.median && `میانهٔ قیمت آپارتمان آماده حدود ${eur(c.median)} است.`,
      inBoth(c, "one", "آپارتمان یک‌خوابه (‎1+1)"),
      `قیمت‌ها از فهرست املاک AZPO در تاریخ ${c.date} محاسبه شده و همراه با آن تغییر می‌کند.`,
    ),
    body: `
## قیمت به چه عواملی بستگی دارد

- **شهر و محله.** ${some(a.m2 && b.m2 && `میانگین هر متر مربع در آنتالیا ${eur(b.m2)} و در آلانیا ${eur(a.m2)} است.`, "در داخل یک شهر هم تفاوت محله‌ها ممکن است از این بیشتر باشد.")}
- **دریا.** ${some(sea(c.sea.antalya, "در آنتالیا"), sea(c.sea.alanya, "در آلانیا")) || "هر چه ملک به ساحل نزدیک‌تر باشد، متر مربع گران‌تر است."}
- **اتاق خواب دوم.** ${second ? `در آلانیا تفاوت میانهٔ قیمت یک‌خوابه و دوخوابه حدود ${eur(second)} است.` : "هر چه آپارتمان بزرگ‌تر باشد، هر متر مربع آن ارزان‌تر است."}
- **مجتمع.** استخر، نگهبانی و باشگاه ورزشی هم قیمت را بالا می‌برد و هم شارژ ماهانه را.
- **آماده یا در حال ساخت.** سازنده قیمت «از» می‌دهد که برای کوچک‌ترین آپارتمان مجتمع است. آن را نمی‌توان با دوخوابهٔ آماده مقایسه کرد.

[محله‌های آنتالیا روی نقشه](${R.areas}) · [قیمت خانه در محله‌های آلانیا](${R.pricesCity("alanya")}) · [قیمت خانه در محله‌های آنتالیا](${R.pricesCity("antalya")})
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: "قیمت آپارتمان در ترکیه چقدر است؟",
        a: some(
          `در تاریخ ${c.date} میانهٔ قیمت آپارتمان آماده در فهرست املاک AZPO حدود ${eur(c.median)} است.`,
          c.range && `قیمت هشت آپارتمان از هر ده مورد بین ${eur(c.range[0])} و ${eur(c.range[1])} است.`,
          c.flats.avgM2 && `میانگین قیمت هر متر مربع ${eur(c.flats.avgM2)} است.`,
        ),
      },
      {
        q: "قیمت آپارتمان یک‌خوابه و دوخوابه چقدر است؟",
        a: some("در ترکیه یک‌خوابه را با ‎1+1 (یک اتاق خواب و پذیرایی با آشپزخانه) و دوخوابه را با ‎2+1 نشان می‌دهند.", inBoth(c, "one", "یک‌خوابه"), inBoth(c, "two", "دوخوابه")),
      },
      c.houses && {
        q: "قیمت ویلا و خانهٔ مستقل در ترکیه چقدر است؟",
        a: some(`میانهٔ قیمت ویلا و خانه در فهرست ما اکنون حدود ${eur(c.houses.middle)} است و ارزان‌ترین آن‌ها از ${price(c.houses.from)} شروع می‌شود.`, houses.length > 1 && `به تفکیک شهر: ${houses.join("، ")}.`),
      },
      low.length > 1 && {
        q: "ارزان‌ترین آپارتمان‌های ترکیه در کدام شهرهاست؟",
        a: some(`از نظر میانهٔ قیمت یک‌خوابه: ${low.map((p) => `${p.in} ${about(p.one)}`).join("، ")}.`, low.some((p) => p.one!.from) && "قیمت‌های «از» مربوط به مجتمع‌های در حال ساخت است."),
      },
      extra(c),
      falling(),
      forecast(c),
      {
        q: "قیمت خانه برای دریافت اقامت و شهروندی ترکیه باید چقدر باشد؟",
        a: `برای اقامت، قیمت خانه در سند مالکیت (تاپو) باید حداقل 200,000 دلار و برای شهروندی 400,000 دلار باشد. در فهرست املاک AZPO ${propsN(c.permit)} از 200,000 دلار و ${propsN(c.citizen)} از 400,000 دلار موجود است. جدا از قیمت، شرایط دیگری هم وجود دارد که پیش از پرداخت بیعانه بررسی می‌کنیم.`,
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
    description: `قیمت خانه در ${name} به یورو و دلار: محله‌ها، یک‌خوابه و دوخوابه، ویلا، هر متر مربع و کنار دریا. ببینید با بودجهٔ خود چه ملکی می‌توانید بخرید. به‌روز برای ${c.year}.`,
    h1: `قیمت خانه در ${name}`,
    lead: some(
      c.layouts.length > 0 && `میانهٔ قیمت آپارتمان: ${layouts(c)}.`,
      row.m2 && `میانگین قیمت هر متر مربع ${eur(row.m2)} است.`,
      `قیمت‌ها از فهرست املاک AZPO در تاریخ ${c.date} محاسبه شده و همراه با آن تغییر می‌کند.`,
    ),
    body: `
## کدام محله‌ها ارزان‌تر و کدام گران‌ترند

${some(spread(c), low.length > 1 && `پایین‌ترین میانهٔ قیمت یک‌خوابه: ${low.map((p) => `${p.in} حدود ${eur(p.one!.eur)}`).join("، ")}.`)}

${row.m2 && other.m2 ? `برای مقایسه، میانگین هر متر مربع در ${CITY[slug === "alanya" ? "antalya" : "alanya"].name} ${eur(other.m2)} است. ` : ""}${slug === "alanya"
  ? `آلانیا محبوب‌ترین جا بین خریداران خارجی هم هست: در ${FOREIGN_PART.months} ماه اول سال ${FOREIGN_PART.year}، ${Math.round(share * 100)}٪ همهٔ خانه‌های فروخته‌شده به خارجی‌ها در ترکیه در آلانیا بود.`
  : "لارا و آلتین‌تاش را جدا از شهرداری‌هایشان محاسبه می‌کنیم: قیمت آن‌ها با محله‌های اطراف تفاوت محسوسی دارد."}

${slug === "antalya" ? `[محله‌های آنتالیا روی نقشه](${R.areas}) · ` : ""}[همهٔ آپارتمان‌های ${name}](/fa/turkey/${slug}/sale/apartments/)

## خانهٔ کنار دریا چقدر گران‌تر است

${sea(c.sea[slug], `در ${name}`) || "هر چه ملک به ساحل نزدیک‌تر باشد، متر مربع گران‌تر است."} پیش از خرید فاصله را روی نقشه بررسی کنید: در آگهی‌ها اغلب فاصلهٔ مستقیم نوشته می‌شود و مسیر پیاده ممکن است طولانی‌تر باشد.
${costPart(c) || ""}
${method}`,
    faq: qa(
      c.median && {
        q: `قیمت آپارتمان در ${name} چقدر است؟`,
        a: some(
          `در تاریخ ${c.date} میانهٔ قیمت آپارتمان آماده در ${name} حدود ${eur(c.median)} است.`,
          c.layouts.length > 0 && `میانهٔ قیمت به تفکیک تعداد اتاق خواب: ${layouts(c)}.`,
          c.range && `قیمت هشت آپارتمان از هر ده مورد بین ${eur(c.range[0])} و ${eur(c.range[1])} است.`,
        ),
      },
      known?.m2 && {
        q: `قیمت هر متر مربع ${known.in} چقدر است؟`,
        a: some(`حدود ${eur(known.m2)} برای آپارتمان‌های آماده.`, row.m2 && `میانگین ${name} ${eur(row.m2)} است.`, known.one && !known.one.from && `میانهٔ قیمت یک‌خوابه ${known.in} حدود ${eur(known.one.eur)} است.`),
      },
      c.houses && {
        q: `قیمت ویلا و خانهٔ مستقل در ${name} چقدر است؟`,
        a: `میانهٔ قیمت حدود ${eur(c.houses.middle)} است و ارزان‌ترین آن‌ها از ${price(c.houses.from)} شروع می‌شود. اکنون ${propsN(c.houses.n)} در فهرست املاک موجود است.`,
      },
      low.length > 1 && { q: `ارزان‌ترین آپارتمان‌های ${name} در کدام محله‌هاست؟`, a: `از نظر میانهٔ قیمت یک‌خوابه: ${low.map((p) => `${p.in} حدود ${eur(p.one!.eur)}`).join("، ")}. ${some(spread(c))}` },
      c.sea[slug].length > 0 && { q: `آپارتمان کنار دریا در ${name} چقدر گران‌تر است؟`, a: `${some(sea(c.sea[slug], `در ${name}`))} یعنی هر متر مربع ${times(c.sea[slug][0].m2, c.sea[slug][c.sea[slug].length - 1].m2)} برابر است. فاصله‌ها بر اساس آگهی‌ها محاسبه شده است.` },
      extra(c),
      {
        q: `آیا می‌توان در ${name} با کمتر از 100,000 یورو آپارتمان خرید؟`,
        a: `بله. اکنون ${propsN(c.upTo(100_000))} تا 100,000 یورو و ${c.upTo(150_000).toLocaleString("en-US")} مورد تا 150,000 یورو موجود است. با این قیمت اقامت صادر نمی‌شود: برای آن، قیمت در سند مالکیت (تاپو) باید حداقل 200,000 دلار باشد.`,
      },
      {
        q: `قیمت خانه در ${name} در یک سال چه تغییری کرده است؟`,
        a: `بانک مرکزی ترکیه آنتالیا را همراه با استان‌های همسایه، بوردور و اسپارتا، محاسبه می‌کند. در یک سال منتهی به نوامبر 2026 قیمت خانه در این منطقه به لیر ${pct(INDEX_YEAR.antalya)} افزایش داشته است. ارزش یورو در همین مدت ${pct(EURO_YEAR)} در برابر لیر بالا رفته است، بنابراین رشد قیمت به یورو حدود ${pct(INDEX_YEAR_EUR)} است.`,
      },
    ),
  };
};

export const FA_PRICES: Record<PriceSlug, PriceTexts> = { "": home, alanya: city("alanya"), antalya: city("antalya") };
