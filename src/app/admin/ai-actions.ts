"use server";
// Settings of the AI: the owner picks who writes (Claude or ChatGPT), the model and the effort, and enters the keys.
// Keys need the password confirmed first, like staff changes; they are stored encrypted and never shown again.
import { revalidatePath } from "next/cache";
import { audit, isConfirmed, requireStaff } from "@/lib/admin/auth";
import { canSeal, deleteSecret, setSecret } from "@/lib/admin/secrets";
import { saveAiSettings } from "@/lib/admin/settings";
import { testProvider } from "@/lib/ai/run";
import { AI_DEFAULTS, IMAGE_QUALITIES, PROVIDERS, isEffort, isModelId, isProvider, type AiSettings, type ImageQuality, type Provider } from "@/lib/ai/models";
import type { FormState } from "@/lib/admin/forms";

const PAGE = "/admin/settings/ai/";
const KEY = { anthropic: "anthropic_key", openai: "openai_key" } as const;
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const sec = (ms: number) => (ms / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 });

export async function saveAiAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("owner");
  const provider = str(fd, "provider");
  if (!isProvider(provider)) return { error: "Выберите, кто пишет тексты: Claude или ChatGPT." };
  const s: AiSettings = structuredClone(AI_DEFAULTS);
  s.provider = provider;
  for (const p of ["anthropic", "openai"] as Provider[]) {
    // A model typed in by hand wins over the list: for models newer than this admin.
    const model = str(fd, `custom_${p}`) || str(fd, `model_${p}`);
    if (!isModelId(model)) return { error: `Модель ${PROVIDERS[p].name} указана неверно: нужен её идентификатор, например ${AI_DEFAULTS.model[p]}.` };
    s.model[p] = model;
    const effort = str(fd, `effort_${p}`);
    if (!isEffort(p, effort)) return { error: "Выберите уровень усилий." };
    s.effort[p] = effort;
  }
  const image = str(fd, "image_custom") || str(fd, "image_model");
  if (!isModelId(image)) return { error: "Модель для картинок указана неверно." };
  s.imageModel = image;
  const quality = str(fd, "image_quality");
  if (!IMAGE_QUALITIES.some((q) => q.id === quality)) return { error: "Выберите качество картинок." };
  s.imageQuality = quality as ImageQuality;
  s.rules = str(fd, "rules").slice(0, 4000);
  try {
    await saveAiSettings(s, me.id);
  } catch (err) {
    console.error(err);
    return { error: "Не удалось сохранить: ошибка базы данных. Попробуйте ещё раз." };
  }
  await audit(me, "ai_settings", `${PROVIDERS[provider].name}: ${s.model[provider]}, ${s.effort[provider]}`);
  revalidatePath(PAGE);
  return { ok: "Сохранено." };
}

export async function saveAiKeyAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("owner");
  if (!(await isConfirmed())) return { error: "Подтвердите действие своим паролем: форма вверху страницы." };
  const provider = str(fd, "provider");
  if (!isProvider(provider)) return { error: "Неизвестный сервис." };
  const key = str(fd, "key");
  if (!/^\S{20,300}$/.test(key)) return { error: `Вставьте ключ ${PROVIDERS[provider].company} целиком: он длинный и начинается с ${PROVIDERS[provider].keyHint}` };
  if (provider === "openai" && key.startsWith("sk-ant-")) return { error: "Это ключ Anthropic (Claude). Вставьте его в карточку Claude." };
  if (provider === "anthropic" && !key.startsWith("sk-ant-")) return { error: "Ключ Anthropic начинается с sk-ant-. Похоже, это ключ другого сервиса." };
  if (!canSeal()) return { error: "На хостинге нет секрета для шифрования ключей. Добавьте переменную ADMIN_SECRET (длинная случайная строка) и пересоберите сайт." };
  try {
    await setSecret(KEY[provider], key, me.id);
  } catch (err) {
    console.error(err);
    return { error: "Не удалось сохранить ключ. Попробуйте ещё раз." };
  }
  await audit(me, "ai_key_set", PROVIDERS[provider].company);
  revalidatePath(PAGE);
  const test = await testProvider(provider, me.id);
  return test.ok
    ? { ok: `Ключ сохранён и работает: ${test.model} ответила за ${sec(test.ms)} с.` }
    : { error: `Ключ сохранён, но проверка не прошла. ${test.error}` };
}

export async function testAiAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireStaff("owner");
  const provider = str(fd, "provider");
  if (!isProvider(provider)) return { error: "Неизвестный сервис." };
  const test = await testProvider(provider, me.id);
  revalidatePath(PAGE);
  return test.ok ? { ok: `Работает: ${test.model} ответила за ${sec(test.ms)} с.` } : { error: test.error };
}

export async function deleteAiKeyAction(fd: FormData) {
  const me = await requireStaff("owner");
  if (!(await isConfirmed())) return;
  const provider = str(fd, "provider");
  if (!isProvider(provider)) return;
  await deleteSecret(KEY[provider]);
  await audit(me, "ai_key_delete", PROVIDERS[provider].company);
  revalidatePath(PAGE);
}
