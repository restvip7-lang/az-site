import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const L = "\u0621-\u0655\u0670-\u06d3\u200c";
const word = (s: string) => new RegExp(`(?<![${L}])(?:${s})(?![${L}])`, "u");

/** One word for one thing: [what must not appear, what the site uses]. */
const TERMS: [RegExp, string][] = [
  [/[\u064a\u0643\u0649\u0629]/u, "ی، ک، ه"],
  [/[\u0660-\u0669\u06f0-\u06f9]/u, "0-9 (шрифт рисует ۰-۹)"],
  [/[\u0621-\u06d3] \d+\s?%|\d\s?% ?[\u0621-\u06d3]/u, "٪"],
  [/ [،؛؟]|،،/u, "без пробела перед знаком"],
  [word("ملک‌ها|ملک‌های|ملک‌هایی|مستغلات"), "املاک"],
  [word("سرمایه‌گذاری ملکی|سرمایه‌گذاری در ملک"), "سرمایه‌گذاری در املاک"],
  [word("تابعیت ترکیه"), "شهروندی ترکیه"],
  [word("طاپو|عوارض تاپو|عوارض سند تاپو"), "سند تاپو، عوارض انتقال سند"],
  [word("مشاورهٔ رایگان|مشاورهٔ مجانی"), "مشاوره رایگان"],
  [word("خرید قسطی"), "خرید اقساطی"],
  [word("آزپو"), "AZPO"],
  [word("نوتر|دفتر اسناد(?! رسمی)"), "دفتر اسناد رسمی"],
  [word("پروانهٔ سکونت"), "پایان‌کار"],
  [word("کد مالیاتی"), "شمارهٔ مالیاتی"],
  [word("کد ملک"), "شناسهٔ ملک"],
  [word("کمپلکس|انبوه‌ساز"), "مجتمع، سازنده"],
  [word("لب ساحل"), "خط اول ساحل"],
  [word("شبانه‌روزی"), "24 ساعته"],
  [word("استخر باز|استخر بی‌کران"), "استخر روباز، استخر اینفینیتی"],
  [word("فیتنس|سالن بدنسازی"), "باشگاه ورزشی"],
  [word("فروش دوباره"), "فروش مجدد"],
  [word("پیاده‌رو ساحلی|پیاده‌روی ساحلی"), "پیاده‌راه ساحلی"],
  [word("جستجو|جستجوی"), "جست‌وجو"],
  [word("شماره تلفن|شمارهٔ تلفن"), "شمارهٔ تماس"],
  [word("نشانی"), "آدرس"],
  [word("سایت|وبسایت|پیوند"), "وب‌سایت، لینک"],
  [word("پرسش‌های"), "سؤالات"],
  [word("کاتالوگ"), "فهرست املاک"],
  [word("الان|خیلی|ولی|به خاطر|بچه‌ها"), "اکنون، بسیار، اما، به دلیل"],
  [/(?:محمودلار|اوبا|کستل|آوسالار|کارگیجاک|کنیالتی|لارا|مرادپاشا|کپز|آلتین‌تاش) (?:آلانیا|آنتالیا)/u, "запятая между районом и городом"],
  [word("مورات‌پاشا|بویوک‌چکمجه|باهچه‌لی‌اولر|ساریر|کادی‌کوی|مال‌تپه|تومک|قیزکالسی|اسنیورت|چامیووا"), "названия районов из глоссария"],
];

const SRC = join(import.meta.dirname, "../src");
const files = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? files(join(d, n)) : [join(d, n)]));

describe("Farsi terms", () => {
  it("keeps one term for one thing on every page", () => {
    const found: string[] = [];
    for (const f of files(SRC).filter((f) => /\.tsx?$|words[\\/]fa\.json$/.test(f) && !/[\\/]admin[\\/]|ai-search|digits/.test(f)))
      for (const [n, line] of readFileSync(f, "utf8").split("\n").entries())
        if (/[\u0621-\u06d3]/u.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line))
          for (const [bad, good] of TERMS) if (bad.test(line)) found.push(`${f.slice(SRC.length + 1)}:${n + 1} «${line.match(bad)?.[0]}» → ${good}`);
    expect(found).toEqual([]);
  });
});
