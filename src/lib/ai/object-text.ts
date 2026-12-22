// What the AI is told when it writes an object's name and description: the rules (SEO, facts only),
// the object's facts from the form, and the answer's shape. Shared by the server route; pure, so it is tested.
import { OBJECT_DISTANCES } from "@/lib/admin/forms";

export type ObjectAiMode = "write" | "improve" | "translate";
export const OBJECT_LANGS = ["ru", "en"] as const;
export type ObjectLang = (typeof OBJECT_LANGS)[number];
export type ObjectTexts = Record<ObjectLang, { title: string; description: string }>;

export const LANG_NAME: Record<ObjectLang, { in: string; of: string }> = {
  ru: { in: "на русском", of: "русский" },
  en: { in: "на английском", of: "английский" },
};

const TEXT = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description"],
  properties: { title: { type: "string" }, description: { type: "string" } },
};
/** The answer: a name and a description in every language of the site. */
export const OBJECT_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: [...OBJECT_LANGS],
  properties: Object.fromEntries(OBJECT_LANGS.map((l) => [l, TEXT])),
};

export const isObjectAiMode = (v: unknown): v is ObjectAiMode => v === "write" || v === "improve" || v === "translate";
export const isObjectLang = (v: unknown): v is ObjectLang => OBJECT_LANGS.includes(v as ObjectLang);

type Fields = Record<string, string | string[] | undefined>;
const one = (f: Fields, k: string) => {
  const v = f[k];
  return (Array.isArray(v) ? v[0] : v)?.toString().trim().slice(0, 300) ?? "";
};
const many = (f: Fields, k: string) => {
  const v = f[k];
  return (Array.isArray(v) ? v : v ? [v] : []).map((x) => x.trim().slice(0, 100)).filter(Boolean).slice(0, 40);
};
const range = (a: string, b: string, unit = "") => (a && b && a !== b ? `от ${a} до ${b}${unit}` : a ? `${a}${unit}` : "");

/** The object's facts as lines for the AI, from the form's fields. Only what is filled in. */
export function objectFacts(f: Fields, labels: { city?: string; district?: string } = {}): string[] {
  const project = one(f, "is_project") === "1";
  const lines: (string | false | undefined)[] = [
    `Что это: ${project ? "новостройка застройщика (жилой комплекс с несколькими планировками)" : "отдельный объект (одна квартира, вилла или помещение)"}`,
    one(f, "title") && `${project ? "Название комплекса" : "Название, которое ввёл менеджер"}: ${one(f, "title")}`,
    one(f, "developer") && `Застройщик: ${one(f, "developer")}`,
    labels.city && `Город: ${labels.city.slice(0, 80)}`,
    labels.district && `Район: ${labels.district.slice(0, 80)}`,
    many(f, "types").length > 0 && `Тип недвижимости: ${many(f, "types").join(", ")}`,
    many(f, "layouts").length > 0 && `Планировки (спальни+гостиные): ${many(f, "layouts").join(", ")}`,
    range(one(f, "bed_min"), one(f, "bed_max")) && `Спален: ${range(one(f, "bed_min"), one(f, "bed_max"))}`,
    range(one(f, "bathrooms"), one(f, "bathrooms_max")) && `Санузлов: ${range(one(f, "bathrooms"), one(f, "bathrooms_max"))}`,
    range(one(f, "area"), one(f, "area_max"), " м²") && `Площадь: ${range(one(f, "area"), one(f, "area_max"), " м²")}`,
    one(f, "floor") && `Этаж: ${one(f, "floor")}`,
    one(f, "floors") && `Этажей в доме: ${one(f, "floors")}`,
    one(f, "year") && `Год сдачи: ${one(f, "year")}`,
    one(f, "furnished") && "С мебелью: да",
    one(f, "price") && `Цена: ${range(one(f, "price"), one(f, "price_max"))} ${one(f, "currency") === "USD" ? "долларов" : "евро"}`,
    one(f, "installments") && `Рассрочка: ${one(f, "installments")}`,
    many(f, "tags").length > 0 && `Метки каталога: ${many(f, "tags").join(", ")}`,
    many(f, "features").length > 0 && `Инфраструктура: ${many(f, "features").join(", ")}`,
    many(f, "views").length > 0 && `Вид из окон: ${many(f, "views").join(", ")}`,
    many(f, "heating").length > 0 && `Отопление и кондиционер: ${many(f, "heating").join(", ")}`,
    ...OBJECT_DISTANCES.map(([k, label]) => {
      const v = one(f, `dist_${k}`);
      return Boolean(v) && `${label}: ${v} ${one(f, `dist_${k}_unit`) === "km" ? "км" : "м"}`;
    }),
  ];
  return lines.filter((l): l is string => Boolean(l));
}

const RULES = `Ты пишешь тексты для сайта AZPO Estate, агентства недвижимости в Турции (работает с 2003 года, офисы в Алании и Анталии). Покупатели в основном из России, Казахстана и других стран СНГ; английскую версию читают иностранцы из других стран.

Задача: название и описание страницы объекта на продажу, на русском и на английском.

Правила:
1. Только факты из карточки объекта и из текста менеджера. Не придумывай цены, расстояния, год сдачи, инфраструктуру, вид из окон, рассрочку, доходность, сроки получения ВНЖ или гражданства. Если факта нет, не касайся этой темы.
2. Текст для поисковиков без переспама. В названии и в первом абзаце естественно используй главный запрос: тип недвижимости, планировка, район и город (например, «квартира 2+1 в Махмутларе, Алания»). В остальном тексте 2–3 близкие формулировки (купить, у моря, новостройка, планировка). Каждая фраза должна читаться как живой текст.
3. Первый абзац отвечает на главный вопрос покупателя: что это, где и кому подойдёт. Дальше расположение и расстояния, комплекс и инфраструктура, квартира или планировки, условия покупки (цена, рассрочка, если они есть). Последний абзац коротко приглашает обсудить объект со специалистом AZPO, без давления.
4. Описание: 3–5 абзацев, 900–1600 знаков на русском, абзацы разделены пустой строкой. Обычный текст: без markdown, заголовков, списков, эмодзи, восклицательных знаков, слов заглавными буквами и превосходных степеней без фактов («лучший», «уникальный»).
5. Название: до 70 знаков. Для отдельного объекта: тип, планировка и место, например «Квартира 2+1 с видом на море в Махмутларе». Для новостройки застройщика название комплекса остаётся как есть.
6. Английская версия не дословный перевод, а естественный текст для иностранного покупателя с теми же фактами; главный запрос вида «2+1 apartment for sale in Mahmutlar, Alanya». Города и районы латиницей (Alanya, Mahmutlar, Antalya), цены и единицы те же.
7. Цену пиши как в карточке, с валютой; при диапазоне цен пиши «от».
8. Не упоминай другие агентства и сайты, не давай ссылок и телефонов.`;

/** The system prompt: the built-in rules and the company's own. */
export function objectSystem(companyRules: string): string {
  const own = companyRules.trim();
  return own ? `${RULES}\n\nДополнительные правила компании:\n${own.slice(0, 4000)}` : RULES;
}

const clip = (s: string, n: number) => s.trim().slice(0, n);

/** The request itself: what to do, the facts, and the text to start from. */
export function objectPrompt(mode: ObjectAiMode, facts: string[], texts: ObjectTexts, source: ObjectLang): string {
  const src = texts[source];
  const others = OBJECT_LANGS.filter((l) => l !== source).map((l) => LANG_NAME[l].of).join(", ");
  const card = `Карточка объекта:\n${facts.map((l) => `- ${l}`).join("\n")}`;
  const given = `Название: ${clip(src.title, 300) || "(пусто)"}\nОписание:\n${clip(src.description, 8000) || "(пусто)"}`;
  if (mode === "write") return `Напиши название и описание по карточке ниже, на русском и на английском.\n\n${card}`;
  if (mode === "improve")
    return `Менеджер написал текст ${LANG_NAME[source].in}. Улучши его по правилам: сохрани все факты и мысли менеджера, исправь ошибки, сделай текст понятнее покупателю и сильнее для поисковиков. Не добавляй фактов, которых нет в тексте и в карточке. Затем сделай по улучшенному тексту версию на языках: ${others}.\n\n${card}\n\nТекст менеджера (${LANG_NAME[source].of}):\n${given}`;
  return `Ниже готовый текст ${LANG_NAME[source].in}. Верни его без изменений в поле «${source}», а для языков (${others}) сделай версию по правилу 6.\n\n${card}\n\nГотовый текст (${LANG_NAME[source].of}):\n${given}`;
}

/** Checks the AI's answer: every language with a name and a description. */
export function readObjectTexts(json: unknown): ObjectTexts | null {
  if (!json || typeof json !== "object") return null;
  const out = {} as ObjectTexts;
  for (const l of OBJECT_LANGS) {
    const t = (json as Record<string, unknown>)[l] as { title?: unknown; description?: unknown } | undefined;
    if (!t || typeof t.title !== "string" || typeof t.description !== "string" || !t.description.trim()) return null;
    out[l] = { title: t.title.trim().slice(0, 200), description: t.description.trim().replace(/\n{3,}/g, "\n\n").slice(0, 10000) };
  }
  return out;
}
