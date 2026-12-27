import { describe, expect, it } from "vitest";
import { MAX_TRIES, contactFields, dealFields, directionOf, guessStages, normaliseBitrix, parseWebhook, phoneVariants, retryIn, statusOfStage } from "@/lib/bitrix/types";

const settings = normaliseBitrix({ on: true, portal: "azpo.bitrix24.ru", source: "WEB", funnels: { property: 0, transfer: 5 }, heads: { alanya: { id: 7, name: "Елена" }, antalya: { id: 9, name: "Акиф" } } });
const lead = { id: 157, office: "alanya" as const, name: "Иван", phone: "+79051234567", context: "просмотр объекта ID 147 — Квартира", message: "Звоните [url=http://x.ru]сюда[/url]", page: "/ru/turkey/alanya/az00147/", lang: "ru", source: { last: { utm_source: "yandex", utm_medium: "cpc", utm_campaign: "alanya" } } };

describe("leads in Bitrix24", () => {
  it("reads the webhook only as Bitrix24 gives it", () => {
    expect(parseWebhook(" https://azpo.bitrix24.ru/rest/12/a1b2c3d4e5f6g7h8/ ")).toEqual({ portal: "azpo.bitrix24.ru", user: "12", code: "a1b2c3d4e5f6g7h8" });
    expect(parseWebhook("https://azpo.bitrix24.ru/rest/12/a1b2c3d4e5f6g7h8/crm.deal.list.json")?.code).toBe("a1b2c3d4e5f6g7h8");
    expect(parseWebhook("https://azpo.bitrix24.com.tr/rest/api/12/a1b2c3d4e5f6g7h8")?.portal).toBe("azpo.bitrix24.com.tr");
    for (const bad of ["http://azpo.bitrix24.ru/rest/12/a1b2c3d4e5f6g7h8/", "https://evil.ru/rest/12/a1b2c3d4e5f6g7h8/", "https://azpo.bitrix24.ru@evil.ru/rest/1/a1b2c3d4e5f6/", "https://azpo.bitrix24.ru.evil.ru/rest/1/a1b2c3d4e5f6/", "https://azpo.bitrix24.ru/crm/", ""])
      expect(parseWebhook(bad), bad).toBeNull();
  });

  it("sends the transfer to its own funnel, everything else to property", () => {
    expect(directionOf({ context: "Трансфер", page: "/ru/transfer/" })).toBe("transfer");
    expect(directionOf({ context: "Написать", page: "/en/transfer/" })).toBe("transfer");
    expect(directionOf(lead)).toBe("property");
    expect(directionOf({})).toBe("property");
  });

  it("makes a deal with the object, the page, the source and the site's number", () => {
    const d = dealFields(lead, 41, settings, "https://azpo.ru");
    expect(d).toMatchObject({ categoryId: 0, contactsId: [41], assignedById: 7, originatorId: "azpo.ru", originId: "157", sourceId: "WEB", sourceDescription: "Яндекс Директ, кампания alanya", utm: { source: "yandex", medium: "cpc", campaign: "alanya" } });
    expect(d.title).toBe("Заявка с сайта №157: просмотр объекта ID 147 — Квартира");
    expect(d.comments).toContain("https://azpo.ru/ru/turkey/alanya/az00147/");
    expect(d.comments).toContain("русский");
    expect(d.comments).not.toContain("[url");
    expect(dealFields({ ...lead, office: "antalya" }, 41, settings, "").assignedById).toBe(9);
    const t = dealFields({ id: 158, name: "Ann", phone: "+4915112345678", context: "Трансфер" }, 41, settings, "https://azpo.ru");
    expect(t.categoryId).toBe(5);
    expect(t).not.toHaveProperty("assignedById");
    expect(t).not.toHaveProperty("utm");
    expect(dealFields({ ...lead, context: "я".repeat(400) }, 1, settings, "").title.length).toBe(255);
  });

  it("writes the phone in one form and looks for it in all the usual ones", () => {
    expect(contactFields({ ...lead, phone: "+7 (905) 123-45-67" }, settings).phone).toEqual([{ valueTypeId: "MOBILE", value: "+79051234567" }]);
    expect(phoneVariants("+79051234567")).toEqual(expect.arrayContaining(["+79051234567", "79051234567", "89051234567", "+7 905 123 45 67", "8 (905) 123-45-67"]));
    expect(phoneVariants("+905391234567")).toEqual(expect.arrayContaining(["+905391234567", "05391234567"]));
    expect(phoneVariants("12345")).toEqual(["12345"]);
  });

  it("keeps broken settings harmless", () => {
    expect(normaliseBitrix(null)).toEqual({ on: false, portal: "", source: "WEB", funnels: { property: 0, transfer: 0 }, heads: { alanya: null, antalya: null }, transfer: null, stages: { property: null, transfer: null } });
    expect(normaliseBitrix({ on: "yes", portal: "https://x", source: "a b", funnels: { property: -1 }, heads: { alanya: { id: "7" } }, transfer: 5, stages: { property: "x" } })).toEqual(normaliseBitrix(null));
    expect(normaliseBitrix({ stages: { property: { deal: "<b>", in_work: "C5:NEW" } } }).stages.property).toEqual({ in_work: "C5:NEW", showing: "", deal: "", refused: "" });
  });

  const stages = [
    { id: "NEW", name: "Новая", semantics: "process" }, { id: "PREPARATION", name: "Подбор", semantics: "process" },
    { id: "EXECUTING", name: "Показ объекта", semantics: "process" }, { id: "FINAL_INVOICE", name: "Задаток", semantics: "process" },
    { id: "WON", name: "Сделка успешна", semantics: "success" }, { id: "LOSE", name: "Сделка провалена", semantics: "failure" }, { id: "APOLOGY", name: "Анализ", semantics: "apology" },
  ];

  it("finds the funnel's stages for the lead's statuses", () => {
    expect(guessStages(stages)).toEqual({ in_work: "PREPARATION", showing: "EXECUTING", deal: "WON", refused: "LOSE" });
    expect(guessStages([stages[0], stages[4]])).toEqual({ in_work: "", showing: "", deal: "WON", refused: "" });
  });

  it("reads the lead's status back from the deal's stage", () => {
    const map = guessStages(stages);
    expect(statusOfStage("PREPARATION", stages, map, "new")).toBe("in_work");
    expect(statusOfStage("FINAL_INVOICE", stages, map, "in_work")).toBe("showing");
    expect(statusOfStage("WON", stages, map, "showing")).toBe("deal");
    expect(statusOfStage("APOLOGY", stages, map, "in_work")).toBe("refused");
    expect(statusOfStage("NEW", stages, map, "in_work")).toBe("new");
    expect(statusOfStage("EXECUTING", stages, map, "showing")).toBeNull();
    expect(statusOfStage("C9:OTHER", stages, map, "new")).toBeNull();
    expect(statusOfStage("PREPARATION", stages, map, "done")).toBeNull();
    // No stages of their own for «В работе» and «Показ»: a deal standing still does not undo them.
    const few = { ...map, in_work: "", showing: "" };
    expect(statusOfStage("NEW", stages, few, "in_work")).toBeNull();
    expect(statusOfStage("PREPARATION", stages, few, "showing")).toBeNull();
  });

  it("tries again for about a week, less and less often", () => {
    const waits = Array.from({ length: MAX_TRIES - 1 }, (_, i) => retryIn(i + 1));
    expect(waits.every((w, i) => i === 0 || w >= waits[i - 1])).toBe(true);
    const days = waits.reduce((a, b) => a + b, 0) / 86_400_000;
    expect(days).toBeGreaterThan(5);
    expect(days).toBeLessThan(8);
  });
});
