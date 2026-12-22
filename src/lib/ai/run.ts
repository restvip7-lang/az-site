// Calls the AI chosen in the admin (Claude or ChatGPT) with the key entered there, and records every call.
// Callers get either the answer or an error a manager can act on, never an exception.
import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { db } from "@/lib/db";
import { getSecret } from "@/lib/admin/secrets";
import { aiSettings } from "@/lib/admin/settings";
import { PROVIDERS, type Provider } from "./models";

export type AiTask = "test" | "object_text" | "translate" | "news" | "image";

export interface AiRequest {
  task: AiTask;
  /** What the model is and the rules it follows. */
  system: string;
  prompt: string;
  /** A JSON schema the answer must follow (objects with every property required, no extra ones). */
  schema?: Record<string, unknown>;
  maxTokens?: number;
  staffId?: number | null;
  /** Another provider than the chosen one (the settings page checks both keys). */
  provider?: Provider;
}

export type AiResult =
  | { ok: true; text: string; json: unknown; model: string; provider: Provider; ms: number }
  | { ok: false; error: string };

const KEY = { anthropic: "anthropic_key", openai: "openai_key" } as const;

async function record(r: { task: AiTask; provider: Provider; model: string; input: number; output: number; ms: number; ok: boolean; error?: string; staffId?: number | null }) {
  try {
    const sql = await db();
    await sql`insert into ai_log (staff_id, task, provider, model, input_tokens, output_tokens, ms, ok, error)
      values (${r.staffId ?? null}, ${r.task}, ${r.provider}, ${r.model}, ${r.input}, ${r.output}, ${r.ms}, ${r.ok}, ${r.error?.slice(0, 500) ?? null})`;
  } catch (err) {
    console.error("ai_log", err);
  }
}

/** Turns what the provider said into a sentence for the manager. */
function explain(p: Provider, err: unknown): string {
  const who = PROVIDERS[p].company;
  const status = err instanceof Anthropic.APIError || err instanceof OpenAI.APIError ? err.status : undefined;
  const text = err instanceof Error ? err.message : String(err);
  if (/credit balance|insufficient_quota|billing/i.test(text)) return `На счёте ${who} закончились деньги. Пополните баланс в кабинете ${who}.`;
  if (status === 401) return `Ключ ${who} не подходит. Проверьте его в настройках ИИ.`;
  if (status === 403) return `Ключу ${who} не хватает прав на эту модель.`;
  if (status === 404) return `У ${who} нет такой модели. Выберите другую в настройках ИИ.`;
  if (status === 429) return `${who} просит подождать: слишком много запросов подряд. Попробуйте через минуту.`;
  if (status && status >= 500) return `У ${who} сбой. Попробуйте ещё раз через пару минут.`;
  if (err instanceof Anthropic.APIConnectionError || err instanceof OpenAI.APIConnectionError) return `Не удалось связаться с ${who}. Попробуйте ещё раз.`;
  if (status === 400) return `${who} не принял запрос: ${text.slice(0, 200)}`;
  return `Не получилось: ${text.slice(0, 200)}`;
}

/** The answer's JSON, when a schema was asked for. */
function parse(text: string, schema?: Record<string, unknown>): { json: unknown } | null {
  if (!schema) return { json: null };
  try {
    return { json: JSON.parse(text) };
  } catch {
    return null;
  }
}

export async function aiText(req: AiRequest): Promise<AiResult> {
  const settings = await aiSettings();
  const provider = req.provider ?? settings.provider;
  const model = settings.model[provider];
  const effort = settings.effort[provider];
  const key = await getSecret(KEY[provider]);
  if (!key) return { ok: false, error: `Не задан ключ ${PROVIDERS[provider].company}. Владелец вставляет его в разделе «Настройки → Искусственный интеллект».` };
  const maxTokens = req.maxTokens ?? 16000;
  const started = Date.now();
  let usage = { input: 0, output: 0 };
  let used = model;
  const fail = async (error: string) => {
    await record({ task: req.task, provider, model: used, ...usage, ms: Date.now() - started, ok: false, error, staffId: req.staffId });
    return { ok: false as const, error };
  };
  try {
    let text = "";
    if (provider === "anthropic") {
      const client = new Anthropic({ apiKey: key, timeout: 280_000, maxRetries: 1 });
      // Asked once more when the answer misses the schema; a second miss is reported.
      for (let attempt = 0; attempt < 2; attempt++) {
        const msg = await client.beta.messages
          .stream({
            model,
            max_tokens: maxTokens,
            // If the model declines for policy reasons, the API retries on its default substitute.
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            system: req.system,
            messages: [{ role: "user", content: req.prompt }],
            output_config: { effort, ...(req.schema ? { format: { type: "json_schema" as const, schema: req.schema } } : {}) },
          })
          .finalMessage();
        used = msg.model;
        usage = { input: usage.input + msg.usage.input_tokens, output: usage.output + msg.usage.output_tokens };
        if (msg.stop_reason === "schema_enforcement_failed" && attempt === 0) continue;
        if (msg.stop_reason === "refusal") return fail("Модель отказалась писать этот текст. Измените исходные данные или попробуйте другую модель.");
        if (msg.stop_reason === "max_tokens") return fail("Ответ не уместился. Попробуйте ещё раз или сократите исходный текст.");
        if (msg.stop_reason !== "end_turn") return fail("Модель не смогла выдать ответ в нужном виде. Попробуйте ещё раз.");
        const blocks = msg.content.filter((b) => b.type === "text");
        text = blocks.length ? blocks[blocks.length - 1].text : "";
        break;
      }
    } else {
      const client = new OpenAI({ apiKey: key, timeout: 280_000, maxRetries: 1 });
      const res = await client.responses.create({
        model,
        reasoning: { effort },
        instructions: req.system,
        input: req.prompt,
        max_output_tokens: maxTokens,
        ...(req.schema ? { text: { format: { type: "json_schema" as const, name: "answer", schema: req.schema, strict: true } } } : {}),
      });
      used = res.model;
      usage = { input: res.usage?.input_tokens ?? 0, output: res.usage?.output_tokens ?? 0 };
      if (res.status === "incomplete") return fail("Ответ не уместился. Попробуйте ещё раз или сократите исходный текст.");
      text = res.output_text;
      if (!text) return fail("Модель отказалась писать этот текст. Измените исходные данные или попробуйте другую модель.");
    }
    const parsed = parse(text, req.schema);
    if (!parsed) return fail("Модель ответила не в том виде. Попробуйте ещё раз.");
    const ms = Date.now() - started;
    await record({ task: req.task, provider, model: used, ...usage, ms, ok: true, staffId: req.staffId });
    return { ok: true, text, json: parsed.json, model: used, provider, ms };
  } catch (err) {
    console.error("ai", provider, err);
    return fail(explain(provider, err));
  }
}

/** A short request to see that the key and the chosen model work. */
export async function testProvider(provider: Provider, staffId: number): Promise<AiResult> {
  return aiText({
    task: "test",
    provider,
    staffId,
    maxTokens: 2000,
    system: "Ты проверяешь подключение. Отвечай одним словом.",
    prompt: "Ответь словом «готово».",
  });
}

/** A picture for a news item. Only ChatGPT (OpenAI) draws, with the image model chosen in the admin. */
export async function aiImage(prompt: string, staffId?: number | null): Promise<{ ok: true; data: Buffer; model: string; ms: number } | { ok: false; error: string }> {
  const settings = await aiSettings();
  const key = await getSecret("openai_key");
  if (!key) return { ok: false, error: "Картинки рисует ChatGPT (OpenAI): владелец вставляет ключ OpenAI в разделе «Настройки → Искусственный интеллект»." };
  const model = settings.imageModel;
  const started = Date.now();
  try {
    const client = new OpenAI({ apiKey: key, timeout: 280_000, maxRetries: 1 });
    const res = await client.images.generate({ model, prompt, size: "1536x1024", quality: settings.imageQuality, output_format: "jpeg", n: 1 });
    const b64 = res.data?.[0]?.b64_json;
    const ms = Date.now() - started;
    const usage = { input: res.usage?.input_tokens ?? 0, output: res.usage?.output_tokens ?? 0 };
    if (!b64) {
      await record({ task: "image", provider: "openai", model, ...usage, ms, ok: false, error: "no image", staffId });
      return { ok: false, error: "ChatGPT не вернул картинку." };
    }
    await record({ task: "image", provider: "openai", model, ...usage, ms, ok: true, staffId });
    return { ok: true, data: Buffer.from(b64, "base64"), model, ms };
  } catch (err) {
    console.error("ai image", err);
    const error = explain("openai", err);
    await record({ task: "image", provider: "openai", model, input: 0, output: 0, ms: Date.now() - started, ok: false, error, staffId });
    return { ok: false, error };
  }
}
