// Where the facts of the Persian-only guide pages come from. Opened on 02.01.2027.
import type { Source } from "../legal";

/** The day the facts of these pages were checked. */
export const FA_CHECKED = "2027-01-02";

const s = (name: string, url: string): Source => ({ name, url });

export const SRC = {
  guide2026: s("دفتر حقوقی Schindhelm: خرید ملک توسط خارجی‌ها در ترکیه، 2026", "https://tr.schindhelm.com/en/news-jusful/news/real-estate-acquisition-by-foreigners-in-tuerkiye-comprehensive-guide-2026"),
  tkgm: s("ادارهٔ کل ثبت اسناد و املاک ترکیه (TKGM): مقررات خریداران خارجی، 09.12.2024", "https://www.tkgm.gov.tr/media-library/b9463be4696e4f83828ea22e321a85ff.pdf"),
  tkgmGuide: s("TKGM: راهنمای خرید ملک برای خارجی‌ها، دسامبر 2024", "https://www.tkgm.gov.tr/sites/default/files/2024-12/Kilavuz-2.pdf"),
  dab: s("TKGM: گواهی تبدیل ارز برای خریداران خارجی", "https://www.tkgm.gov.tr/duyurular/yabanci-gercek-kisi-edinimlerinde-doviz-alim-belgesi-hakkinda-duyuru"),
  safePay: s("وزارت بازرگانی ترکیه: سامانهٔ پرداخت امن، راهنمای 30.11.2026", "https://ticaret.gov.tr/duyurular/tasinmaz-satislarinda-guvenli-odeme-sistemi-rehberi"),
  sales: s("فروش خانه به خارجی‌ها به تفکیک تابعیت و شهر، آمار TÜİK تا نوامبر 2026", "https://www.bosphorusbrokers.com/tr/rehberler/yabancilara-konut-satisi-istatistikleri/"),
  visa: s("وزارت خارجهٔ ترکیه: شرایط ویزا به تفکیک کشور", "https://www.mfa.gov.tr/yabancilarin-tabi-oldugu-vize-rejimi.tr.mfa"),
  permits: s("ادارهٔ مهاجرت ترکیه (Göç İdaresi): انواع اقامت", "https://www.goc.gov.tr/ikamet-izni-cesitleri17"),
  permitFaq: s("ادارهٔ مهاجرت ترکیه: سؤالات متداول دربارهٔ اقامت", "https://www.goc.gov.tr/ikamet-sss"),
  closed: s("ادارهٔ مهاجرت ترکیه: محله‌های ممنوع برای ثبت اقامت، اطلاعیهٔ 30.06.2022", "https://www.goc.gov.tr/mahalle-kapatma-duyurusu-hk2"),
  closedList: s("Habertürk: فهرست 1,169 محلهٔ ممنوع برای ثبت اقامت خارجی‌ها، 2022", "https://www.haberturk.com/turkiye-de-1169-mahalle-yuzde-25-i-gectigi-icin-yabanci-ikametine-kapatildi-yabanci-ikametine-kapali-olan-mahalleler-hangileri-3474538"),
  limbo: s("Iran International، 02.07.2026: سخت‌تر شدن اقامت ایرانی‌ها در ترکیه", "https://www.iranintl.com/en/202607029255"),
  residents: s("خبرگزاری DHA، 26.11.2026: تعداد خارجی‌های دارای اقامت بر اساس تابعیت و شهر", "https://www.dha.com.tr/yerel-haberler/antalya/yabancilarin-istanbuldan-sonraki-tercihi-antal-2988836"),
  turkIs: s("TÜRK-İŞ، 30.12.2026: هزینهٔ زندگی در دسامبر 2026", "https://www.foreks.com/haber/detay/6b34b62a40c5af52fdc48e7f/PICNEWS/tr/aralik-ayinda-aclik-siniri-40-bin-yoksulluk-siniri-130-bin-liraya-dayandi-30-12-26/"),
  wage: s("حداقل دستمزد سال 2027 در ترکیه", "https://www.alomaliye.com/2026/12/22/2027-yili-asgari-ucreti-aciklandi/"),
  rents: s("بانک مرکزی ترکیه: اجارهٔ خانهٔ 100 متری در شهرها، سه‌ماههٔ سوم 2026 (روزنامهٔ Dünya)", "https://www.dunya.com/foto-galeri/ekonomi/turkiyede-kiralarin-en-yuksek-oldugu-iller-100-metrekarelik-evin-aylik-bedeli-ne-kadar-galeri-847534"),
  alanyaBudget: s("بودجهٔ ماهانهٔ یک نفر در آلانیا، اکتبر 2026", "https://www.alanyaeiendom.com/articles/cost-of-living-in-alanya-2026-monthly-budget-guide-expats"),
  alanyaRents: s("اجارهٔ آپارتمان در محله‌های آلانیا، اکتبر 2026", "https://investropa.com/blogs/news/alanya-rents"),
  imei: s("روزنامهٔ رسمی ترکیه، 31.12.2026: عوارض ثبت موبایل در سال 2027 (Yeniçağ)", "https://www.yenicaggazetesi.com/resmi-gazetede-yayimlandi-imei-kayit-ucreti-69-bin-358-tl-yurt-disi-cikis-harci-1590-tl-oldu-1100888h.htm"),
  toman: s("نرخ دلار در بازار آزاد ایران، 02.01.2027", "https://alanchand.com/"),
  bankRules: s("دفتر حقوقی FFK: شرایط افتتاح حساب برای خارجی‌ها، 2026", "https://www.ffkpartnerhukuk.com.tr/yabancilarin-turkiyede-banka-hesabi-acma-sartlari-2026-guncel-hukuki-rehber/"),
  bankPractice: s("حساب بانکی در ترکیه برای خارجی‌ها: تجربهٔ بانک‌ها، 2026", "https://www.deal-tr.com/en/blog/opening-a-bank-account-in-turkey"),
  bankFee: s("کارمزد افتتاح حساب برای اشخاص: بخشنامهٔ 2020/7 بانک مرکزی ترکیه", "https://rehberpanda.com/blog/2026-yabanci-pasaport-turk-banka-hesap-acma/"),
  bankDeposit: s("راهنمای افتتاح حساب در ترکیه: اولین واریز", "https://www.propertyturkey.com/tr/blog-turkey/complete-guide-to-opening-a-bank-account-in-turkey"),
  mellat: s("الجزیره، 19.09.2026: لغو مجوز شعبهٔ بانک ملت در استانبول", "https://www.aljazeera.com/economy/2026/9/19/turkiye-revokes-operating-licence-of-irans-bank-mellat"),
  taxNumber: s("سازمان مالیات ترکیه: درخواست شمارهٔ مالیاتی برای خارجی‌ها", "https://dijital.gib.gov.tr/foreigners/kimlikNoBasvuru"),
  nationality: s("قانون مدنی ایران، مادهٔ 989 دربارهٔ تابعیت دوم (Iran Data Portal)", "https://irandataportal.syr.edu/nationality-law"),
  taxTreaty: s("وزارت خارجهٔ ترکیه: موافقت‌نامه‌های مالیاتی و تاریخ اجرای آن‌ها، از جمله با ایران", "https://wellington-emb.mfa.gov.tr/Mission/ShowInfoNote/121836"),
  gazipasa: s("Pegasus: پرواز استانبول به غازی‌پاشا (آلانیا)", "https://www.flypgs.com/"),
  hague: s("کنفرانس لاهه: کشورهای عضو کنوانسیون آپوستیل", "https://www.hcch.net/en/instruments/conventions/status-table/?cid=41"),
  offPlan: s("پیش‌خرید خانه و حقوق خریدار: بررسی وکیل، 01.11.2026", "https://kulacoglu.av.tr/on-odemeli-konut-satis-sozlesmesi-ve-alicinin-haklari/"),
  kepez: s("خبرگزاری DHA، 12.12.2026: پروندهٔ پیش‌فروش در کپز، آنتالیا", "https://www.dha.com.tr/gundem/antalyada-konut-dolandiriciligi-iddiasi-ayni-daire-2-kisiye-satilmis-2999378"),
  aksu: s("NTV، 27.04.2026: وکالت‌نامهٔ جعلی در ادارهٔ ثبت آکسو", "https://www.ntv.com.tr/galeri/gundem/antalyada-sahte-vekaletle-770-milyon-liralik-vurguna-sucustu-1721889"),
  farmland: s("دفتر حقوقی FFK: خرید زمین کشاورزی توسط خارجی‌ها، 2026", "https://www.ffkpartnerhukuk.com.tr/tarim-arazisi-satin-almak-isteyen-yabancilar-2026-turkiyede-tarla-ve-tarim-arazisi-edinme-rehberi/"),
  farmlandRule: s("دستور وزارت کشاورزی ترکیه دربارهٔ زمین کشاورزی خارجی‌ها", "https://www.lexpera.com.tr/mevzuat/talimatlar/yabanci-uyruklu-gercek-kisilerin-tarim-arazisi-niteligindeki-tasinmazlari-edinim-izni-ve-2"),
  dubai: s("Gulf News، 2026: اقامت دبی با خرید ملک", "https://gulfnews.com/living-in-uae/visa-immigration/dubai-residency-by-investment-guide-1.500523250"),
} satisfies Record<string, Source>;
