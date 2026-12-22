// The AI models the admin offers, with what they cost, and the settings it keeps.
// Shared by the settings page (client) and the server. The lists date from December 2026:
// a newer model can be typed in by its ID on the settings page without a code change.

export type Provider = "anthropic" | "openai";
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";

export interface TextModel {
  id: string;
  name: string;
  note: string;
  /** US dollars per million tokens: what is sent, what comes back. */
  price: [number, number];
}

export const PROVIDERS: Record<Provider, { name: string; company: string; keyHint: string; keyUrl: string }> = {
  anthropic: { name: "Claude", company: "Anthropic", keyHint: "sk-ant-…", keyUrl: "https://platform.claude.com/keys/api-keys" },
  openai: { name: "ChatGPT", company: "OpenAI", keyHint: "sk-…", keyUrl: "https://platform.openai.com/api-keys" },
};

export const TEXT_MODELS: Record<Provider, TextModel[]> = {
  anthropic: [
    { id: "claude-opus-5-6", name: "Claude Opus 5.6", note: "Лучшее качество за свою цену. Рекомендуем.", price: [4, 20] },
    { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", note: "Быстрее и вдвое дешевле Opus.", price: [2, 10] },
    { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", note: "Самая быстрая и дешёвая, для простых текстов.", price: [0.1, 0.5] },
    { id: "claude-fable-5-2", name: "Claude Fable 5.2", note: "Самая сильная, вдвое дороже Opus.", price: [8, 40] },
  ],
  openai: [
    { id: "gpt-6.3-astra", name: "GPT-6.3 Astra", note: "Самая сильная у OpenAI, её OpenAI советует по умолчанию.", price: [8, 40] },
    { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", note: "Основная для повседневных задач.", price: [2, 10] },
    { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", note: "Быстрая и недорогая.", price: [1, 5] },
    { id: "gpt-6-luna", name: "GPT-6 Luna", note: "Самая дешёвая, для простых задач.", price: [0.1, 0.5] },
  ],
};

export const EFFORTS: Record<Provider, { id: Effort; name: string; note: string }[]> = {
  anthropic: [
    { id: "low", name: "Низкий", note: "быстро и дёшево" },
    { id: "medium", name: "Средний", note: "рекомендуем" },
    { id: "high", name: "Высокий", note: "дольше думает, тексты аккуратнее" },
    { id: "xhigh", name: "Очень высокий", note: "для сложных текстов" },
    { id: "max", name: "Максимальный", note: "дольше и дороже всего" },
  ],
  openai: [
    { id: "low", name: "Низкий", note: "быстро и дёшево" },
    { id: "medium", name: "Средний", note: "рекомендуем" },
    { id: "high", name: "Высокий", note: "дольше думает, тексты аккуратнее" },
    { id: "xhigh", name: "Очень высокий", note: "для сложных текстов" },
  ],
};

/** Pictures are made by OpenAI only: Claude writes text but does not draw. */
export const IMAGE_MODELS: { id: string; name: string; note: string }[] = [
  { id: "gpt-image-2.6-sunburst", name: "GPT Image 2.6 Sunburst", note: "Детальнее всего, для обложек новостей. Рекомендуем." },
  { id: "gpt-image-2.6-flare", name: "GPT Image 2.6 Flare", note: "Быстрее и дешевле." },
  { id: "gpt-image-2.5-sunburst", name: "GPT Image 2.5 Sunburst", note: "Прошлое поколение, детальная." },
  { id: "gpt-image-2.5-flare", name: "GPT Image 2.5 Flare", note: "Прошлое поколение, быстрая." },
];
export const IMAGE_QUALITIES = [
  { id: "low", name: "Черновое" },
  { id: "medium", name: "Среднее" },
  { id: "high", name: "Высокое" },
] as const;
export type ImageQuality = (typeof IMAGE_QUALITIES)[number]["id"];

export interface AiSettings {
  /** Who writes the texts. */
  provider: Provider;
  model: Record<Provider, string>;
  effort: Record<Provider, Effort>;
  imageModel: string;
  imageQuality: ImageQuality;
  /** The company's own rules for every text, added to the built-in ones. */
  rules: string;
}

export const AI_DEFAULTS: AiSettings = {
  provider: "anthropic",
  model: { anthropic: "claude-opus-5-6", openai: "gpt-6.3-astra" },
  effort: { anthropic: "medium", openai: "medium" },
  imageModel: "gpt-image-2.6-sunburst",
  imageQuality: "medium",
  rules: "",
};

export const isProvider = (v: unknown): v is Provider => v === "anthropic" || v === "openai";
export const isEffort = (p: Provider, v: unknown): v is Effort => EFFORTS[p].some((e) => e.id === v);
/** A model ID as providers spell them: letters, digits, dots, dashes. */
export const isModelId = (v: string) => /^[a-z0-9][a-z0-9._:-]{1,79}$/i.test(v);

/** Approximate price of one request in US dollars, when the model is one of ours. */
export function costOf(model: string, input: number, output: number): number | null {
  const m = [...TEXT_MODELS.anthropic, ...TEXT_MODELS.openai].find((x) => x.id === model);
  return m ? (input * m.price[0] + output * m.price[1]) / 1e6 : null;
}

/** Reads stored settings, filling what is missing or no longer valid with the defaults. */
export function normaliseAi(raw: unknown): AiSettings {
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<AiSettings>;
  const s: AiSettings = structuredClone(AI_DEFAULTS);
  if (isProvider(r.provider)) s.provider = r.provider;
  for (const p of ["anthropic", "openai"] as Provider[]) {
    const m = r.model?.[p];
    if (typeof m === "string" && isModelId(m)) s.model[p] = m;
    const e = r.effort?.[p];
    if (isEffort(p, e)) s.effort[p] = e;
  }
  if (typeof r.imageModel === "string" && isModelId(r.imageModel)) s.imageModel = r.imageModel;
  if (IMAGE_QUALITIES.some((q) => q.id === r.imageQuality)) s.imageQuality = r.imageQuality as ImageQuality;
  if (typeof r.rules === "string") s.rules = r.rules.slice(0, 4000);
  return s;
}
