// Calls to Bitrix24 through the company's incoming webhook. The webhook's address is a password: it is never
// logged or put into an error text.
import "server-only";
import { getSecret } from "@/lib/admin/secrets";
import { DIRECTIONS, ORIGINATOR, contactFields, dealFields, parseWebhook, phoneVariants, type BitrixSettings, type CrmLead, type Direction, type Person, type Stage } from "./types";

type Result<T> = { ok: true; result: T } | { ok: false; error: string };
// Tests point this at a local stand-in; otherwise the portal from the webhook is called.
const BASE = process.env.BITRIX_API_BASE?.replace(/\/$/, "");

/** Bitrix24's refusals, in words the owner can act on. */
function b24Error(status: number, code: string, text: string): string {
  const c = code.toUpperCase();
  if (c === "INVALID_CREDENTIALS" || c === "NO_AUTH_FOUND") return "Битрикс24 не принял вебхук: его удалили или изменили. Создайте новый и вставьте его в настройках.";
  if (c === "ACCESS_DENIED" && /subscription|commercial/i.test(text)) return "Битрикс24 отвечает, что вебхуки работают только по подписке «BitrixGPT + Маркетплейс». Проверьте её в разделе «Мой тариф».";
  if (c === "INSUFFICIENT_SCOPE") return "У вебхука нет права «CRM (crm)»: добавьте его в настройках вебхука.";
  if (c.includes("ACCESS")) return "У сотрудника, который создал вебхук, нет прав на сделки или контакты в CRM.";
  if (c === "PORTAL_DELETED" || c === "OVERLOAD_LIMIT") return "Битрикс24 закрыл доступ к порталу: обратитесь в его поддержку.";
  if (status === 429 || c === "QUERY_LIMIT_EXCEEDED") return "Битрикс24 просит подождать: слишком много запросов.";
  if (status >= 500) return `Битрикс24 временно не работает (ошибка ${status}).`;
  return `Битрикс24 ответил ошибкой ${status}: ${text || code || "без пояснения"}`.slice(0, 300);
}

/** v3: the current REST version (/rest/api/…); the employees' list exists only in the older one. */
async function call<T>(method: string, body: Record<string, unknown>, v3 = true, webhook?: string): Promise<Result<T>> {
  const hook = parseWebhook(webhook ?? (await getSecret("bitrix_webhook")) ?? "");
  if (!hook) return { ok: false, error: "Вебхук Битрикс24 не сохранён." };
  try {
    const res = await fetch(`${BASE ?? `https://${hook.portal}`}/rest/${v3 ? "api/" : ""}${hook.user}/${hook.code}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
      redirect: "error",
    });
    const data = (await res.json().catch(() => null)) as { result?: T; error?: unknown; error_description?: string } | null;
    if (res.ok && data && data.result !== undefined && !data.error) return { ok: true, result: data.result };
    const e = data?.error as string | { code?: string; message?: string; validation?: { field?: string; message?: string }[] } | undefined;
    const code = typeof e === "string" ? e : e?.code ?? "";
    const text = typeof e === "object" ? [e.message, ...(e.validation ?? []).map((v) => [v.field, v.message].filter(Boolean).join(": "))].filter(Boolean).join("; ") : data?.error_description ?? "";
    return { ok: false, error: b24Error(res.status, code, text) };
  } catch {
    return { ok: false, error: "Битрикс24 не ответил: нет связи с порталом." };
  }
}

export interface Named { id: number; name: string }
export interface BitrixOptions {
  funnels: Named[];
  sources: { id: string; name: string }[];
  /** null: the webhook may not read the employees' list, the owner types a number instead. */
  people: Person[] | null;
}

type User = { ID: string; NAME?: string; LAST_NAME?: string };
const toPerson = (u: User): Person => ({ id: Number(u.ID), name: [u.LAST_NAME, u.NAME].filter(Boolean).join(" ") || `№${u.ID}` });

async function people(webhook?: string): Promise<Person[] | null> {
  const out: Person[] = [];
  for (let start = 0; start < 500; start += 50) {
    const r = await call<User[]>("user.get", { FILTER: { ACTIVE: true, USER_TYPE: "employee" }, start }, false, webhook);
    if (!r.ok) return out.length ? out : null;
    out.push(...r.result.map(toPerson));
    if (r.result.length < 50) break;
  }
  return out.sort((a, b) => a.name.localeCompare(b.name, "ru"));
}

/** Funnels, sources and employees to choose from. Also the check of a webhook: it fails when the CRM does not open. */
export async function bitrixOptions(webhook?: string): Promise<{ ok: true; options: BitrixOptions } | { ok: false; error: string }> {
  const [funnels, sources, staff] = await Promise.all([
    call<{ items: Named[] }>("crm.deal.category.list", { pagination: { limit: 100 } }, true, webhook),
    call<{ items: { id: string; name: string }[] }>("crm.dictionary.source.list", { select: ["id", "name"], pagination: { limit: 200 } }, true, webhook),
    people(webhook),
  ]);
  if (!funnels.ok) return funnels;
  if (!sources.ok) return sources;
  return { ok: true, options: { funnels: funnels.result.items, sources: sources.result.items, people: staff } };
}

/**
 * Puts a lead into Bitrix24: finds the contact by phone or adds one, then adds the deal. An answer can get lost
 * after the deal is made, so the deal is looked for first by the lead's number.
 */
export async function pushLead(lead: CrmLead, s: BitrixSettings, site: string): Promise<{ ok: true; deal: number } | { ok: false; error: string }> {
  type Found = { items: { id: number }[] };
  const made = await call<Found>("crm.deal.list", {
    select: ["id"],
    filter: [["originatorId", "=", ORIGINATOR], ["originId", "=", String(lead.id)]],
    pagination: { limit: 1 },
  });
  if (!made.ok) return made;
  if (made.result.items.length) return { ok: true, deal: made.result.items[0].id };

  const known = await call<Found>("crm.contact.list", {
    select: ["id"],
    filter: [["phone.value", "in", phoneVariants(lead.phone)]],
    order: { id: "ASC" },
    pagination: { limit: 1 },
  });
  if (!known.ok) return known;
  let contact = known.result.items[0]?.id;
  if (!contact) {
    const added = await call<{ id: number }>("crm.contact.add", { fields: contactFields(lead, s) });
    if (!added.ok) return added;
    contact = added.result.id;
  }

  const deal = await call<{ id: number }>("crm.deal.add", { fields: dealFields(lead, contact, s, site) });
  return deal.ok ? { ok: true, deal: deal.result.id } : deal;
}

/** The stages of a funnel, in its order. */
export async function funnelStages(category: number): Promise<Result<Stage[]>> {
  const r = await call<{ STATUS_ID: string; NAME: string; EXTRA?: { SEMANTICS?: string } }[]>("crm.status.list", {
    order: { SORT: "ASC" },
    filter: { ENTITY_ID: category ? `DEAL_STAGE_${category}` : "DEAL_STAGE" },
  }, false);
  if (!r.ok) return r;
  // In every funnel but the general one a stage carries the funnel's number: C5:NEW.
  const full = (id: string) => (category && !id.includes(":") ? `C${category}:${id}` : id);
  return { ok: true, result: r.result.map((x) => ({ id: full(x.STATUS_ID), name: x.NAME, semantics: x.EXTRA?.SEMANTICS || "process" })) };
}

/** The stages of both directions' funnels. */
export async function allStages(funnels: Record<Direction, number>): Promise<Result<Record<Direction, Stage[]>>> {
  const [property, transfer] = await Promise.all(DIRECTIONS.map((d) => funnelStages(funnels[d.id])));
  if (!property.ok) return property;
  if (!transfer.ok) return transfer;
  return { ok: true, result: { property: property.result, transfer: transfer.result } };
}

export const moveDeal = (deal: number, stageId: string) => call<unknown>("crm.deal.update", { id: deal, fields: { stageId } });

export interface DealNow { id: number; stageId: string; assignedById: number | null }
/** Where these deals are now and whose they are; a deleted deal is simply missing. */
export async function dealsNow(ids: number[]): Promise<Result<DealNow[]>> {
  const out: DealNow[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await call<{ items: DealNow[] }>("crm.deal.list", { select: ["id", "stageId", "assignedById"], filter: [["id", "in", ids.slice(i, i + 50)]], pagination: { limit: 50 } });
    if (!r.ok) return r;
    out.push(...r.result.items);
  }
  return { ok: true, result: out };
}

/** Employees' names by their numbers; empty when the webhook may not read them. */
export async function namesOf(ids: number[]): Promise<Map<number, string>> {
  if (!ids.length) return new Map();
  const r = await call<User[]>("user.get", { FILTER: { ID: ids.slice(0, 50) } }, false);
  return new Map(r.ok ? r.result.map(toPerson).map((p) => [p.id, p.name]) : []);
}
