// Settings of the AI news: where to read, what is interesting, whether the daily run is on. Shared by page and server.

export type SourceKind = "rss" | "page" | "telegram";
export const SOURCE_KINDS: Record<SourceKind, { name: string; note: string }> = {
  rss: { name: "RSS", note: "Лента новостей сайта: самый надёжный способ." },
  page: { name: "Сайт", note: "Страница новостей без ленты: берём ссылки на статьи с неё." },
  telegram: { name: "Telegram", note: "Открытый канал: читаем его веб-страницу t.me/s/…" },
};

export interface NewsSource {
  id: string;
  /** What the person entered: a site, a feed or a channel. */
  url: string;
  /** What is read: the feed found on the site, the channel's web page, or the page itself. */
  read: string;
  kind: SourceKind;
  name: string;
  on: boolean;
}

export interface NewsSettings {
  on: boolean;
  sources: NewsSource[];
  /** What the readers care about: the AI picks news by it. */
  topics: string;
  /** How many news wait in the queue. */
  queue: number;
}

export const NEWS_TOPICS_DEFAULT = [
  "Читатели: покупатели недвижимости в Турции из России, Казахстана и других стран СНГ, а также те, кто уже купил.",
  "Интересно: рынок недвижимости Турции, цены и спрос, новые проекты и инфраструктура Алании, Анталии и побережья;",
  "законы о покупке недвижимости иностранцами, ВНЖ, гражданство за инвестиции, налоги и сборы, оценка (экспертиза), тапу;",
  "банки, переводы денег и курсы валют, если это касается покупателей; авиарейсы в Анталию и Газипашу; жизнь иностранцев в Турции.",
  "Не интересно: политика, происшествия, спорт, светская хроника, реклама застройщиков.",
].join("\n");

export const NEWS_DEFAULTS: NewsSettings = { on: false, sources: [], topics: NEWS_TOPICS_DEFAULT, queue: 3 };

const http = (v: unknown): v is string => typeof v === "string" && /^https?:\/\/\S+$/i.test(v) && v.length <= 500;

export function normaliseNews(raw: unknown): NewsSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<NewsSettings>;
  const sources = (Array.isArray(r.sources) ? r.sources : [])
    .filter((s): s is NewsSource => !!s && typeof s === "object" && http(s.url) && http(s.read) && s.kind in SOURCE_KINDS)
    .map((s) => ({ id: String(s.id).slice(0, 40), url: s.url, read: s.read, kind: s.kind, name: String(s.name ?? "").slice(0, 80), on: s.on !== false }))
    .slice(0, 30);
  const topics = typeof r.topics === "string" && r.topics.trim() ? r.topics.slice(0, 3000) : NEWS_TOPICS_DEFAULT;
  const queue = typeof r.queue === "number" && r.queue >= 1 && r.queue <= 5 ? Math.round(r.queue) : 3;
  return { on: r.on === true, sources, topics, queue };
}
