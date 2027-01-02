// Names of the guide pages that exist in Persian only.
import { curLang } from "../lang";
import { FA_BUYING, FA_LIVING, type FaSlug } from "../guide/fa-slugs";
import { routes } from "../routes";

const R = routes("fa");

const NAMES: Record<FaSlug, [icon: string, label: string, hint: string]> = {
  iranians: ["guide", "خرید خانه برای ایرانیان", "شرایط، مدارک، پرداخت و اقامت"],
  installment: ["calc", "خرید اقساطی از سازنده", "پیش‌پرداخت، قرارداد و حقوق شما"],
  risks: ["due-diligence", "خطرها و کلاهبرداری", "پیش از پرداخت بیعانه چه مواردی بررسی شود"],
  "power-of-attorney": ["legal-consultation", "وکالت‌نامه و خرید بدون سفر", "محل امضا و متن وکالت‌نامه"],
  "tax-number-bank": ["mortgage", "شمارهٔ مالیاتی و حساب بانکی", "مدارک، شرایط بانک‌ها و هزینه"],
  land: ["areas", "خرید زمین", "محدودیت‌ها و زمین کشاورزی"],
  "closed-districts": ["residence-permit", "محله‌های ممنوع برای ثبت اقامت", "آلانیا، آنتالیا، مرسین و استانبول"],
  "moving-to-turkey": ["transfer", "مهاجرت به ترکیه", "راه‌های اقامت و هزینهٔ زندگی به دلار و تومان"],
  "where-to-buy": ["prices", "در کدام شهر ملک بخریم", "مقایسهٔ شهرها برای زندگی و سرمایه"],
  "alanya-or-antalya": ["areas", "آلانیا یا آنتالیا", "قیمت، دریا، کار و فاصله‌ها"],
  "living-in-alanya": ["after-sales", "زندگی در آلانیا", "هزینهٔ ماهانه، مزایا و معایب"],
  "alanya-areas": ["viewing-tour", "بهترین محله‌های آلانیا", "برای زندگی، ساحل و آرامش"],
  "living-in-antalya": ["office", "زندگی در آنتالیا", "هزینه‌ها، محله‌ها و آب‌وهوا"],
};

const item = (slug: FaSlug) => ({ slug, icon: NAMES[slug][0], href: R.guidePage(slug), label: NAMES[slug][1], hint: NAMES[slug][2] });

/** Every Persian-only page by subject; empty in other languages. */
export const faGuides = () =>
  curLang() === "fa"
    ? [
        { title: "خرید ملک در ترکیه", items: FA_BUYING.map(item) },
        { title: "زندگی و انتخاب شهر", items: FA_LIVING.map(item) },
      ]
    : [];

/** The most wanted ones, for the site menu and the footer. */
export const faFeatured = () => (curLang() === "fa" ? (["iranians", "moving-to-turkey", "installment"] as const).map(item) : []);
