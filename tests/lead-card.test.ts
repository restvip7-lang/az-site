import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normaliseBitrix } from "@/lib/bitrix/types";
import { leadCard, maskPhone, responsibleNow } from "@/lib/lead-card";
import type { LeadRow } from "@/lib/leads";
import { objectOfLead, officeOfCity, officeOfLead } from "@/lib/offices";

const settings = normaliseBitrix({ on: true, portal: "azpo.bitrix24.ru", heads: { antalya: { id: 9, name: "Акиф Бахтияр" } } });
const lead: LeadRow = {
  id: 157, created_at: new Date("2026-12-27T13:20:00Z"), name: "Иван <b>", phone: "+7 905 123-45-67", message: undefined, context: "просмотр объекта ID 147 — Квартира & море",
  page: "/ru/turkey/antalya/az00147/", lang: "ru", source: null, status: "new", notified: true, flag: null, office: "antalya", status_by: null, status_at: null,
  crm_state: null, crm_deal: null, crm_error: null, crm_person: null, crm_name: null,
};

describe("the office of a lead", () => {
  it("comes from the page, then from the subject", () => {
    expect(officeOfLead({ page: "/ru/turkey/alanya/mahmutlar/", context: "Квартиры в Анталии" })).toBe("alanya");
    expect(officeOfLead({ page: "/en/turkey/belek/az00001/" })).toBe("antalya");
    expect(officeOfLead({ page: "/ru/", context: "Персональная подборка; Где: Анталия" })).toBe("antalya");
    expect(officeOfLead({ page: "/ru/blog/x/", context: "Алания или Анталия: где жить" })).toBeNull();
    expect(officeOfLead({ page: "/ru/turkey/istanbul/", context: "Квартиры в Стамбуле" })).toBeNull();
    expect(officeOfLead({ page: "/en/turkey/bodrum/yalikavak/sale/id755/", context: "просмотр объекта ID 755 — Квартира 3+1, Бодрум, Ялыкавак" })).toBeNull();
    expect(officeOfCity("mersin")).toBeNull();
  });
  it("can be looked up by the object", () => {
    expect(objectOfLead({ context: "просмотр объекта ID 147 — Вилла", page: "/ru/turkey/sale/id9/" })).toBe(147);
    expect(objectOfLead({ context: "похожий на проданный объект ID 900001 — Вилла" })).toBe(900001);
    expect(objectOfLead({ page: "/ru/turkey/alanya/az00147/" })).toBe(147);
    expect(objectOfLead({ page: "/ru/contacts/", context: "Контакты" })).toBeNull();
  });
});

describe("the lead's card in Telegram", () => {
  beforeEach(() => vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://azpo.ru"));
  afterEach(() => vi.unstubAllEnvs());

  it("shows a new lead with its responsible person", () => {
    const c = leadCard(lead, settings);
    expect(c.html).toContain("<h3>Новая заявка №157 с azpo.ru</h3>");
    expect(c.html).toContain("Иван &lt;b&gt;");
    expect(c.html).toContain("Квартира &amp; море");
    expect(c.html).toContain("<td>Отвечает</td><td><b>Акиф Бахтияр</b>");
    expect(c.text).toContain("Время: 27.12, 16:20");
    expect(c.html).not.toMatch(/tg-button|wa\.me/);
  });

  it("keeps long texts out of the table: a phone cuts off a wide one", () => {
    const { html } = leadCard({ ...lead, message: "Позвоните вечером" }, settings);
    const [above, table] = html.split("<table");
    expect(above).toContain("<p><b>Что нужно:</b> просмотр объекта ID 147");
    expect(above).toContain("<p><b>Сообщение:</b> Позвоните вечером</p>");
    expect(above).toContain('<a href="https://azpo.ru/ru/turkey/antalya/az00147/">/ru/turkey/antalya/az00147/</a>');
    for (const [, name] of table.matchAll(/<tr><td>([^<]*)/g)) expect(name.length).toBeLessThan(10);
  });

  it("shows who has it, but not the status", () => {
    const at = new Date("2026-12-27T14:00:00Z");
    const work: LeadRow = { ...lead, status: "in_work", status_by: "Наталия", status_at: at, crm_state: "sent", crm_deal: "512", crm_person: 9, crm_name: "Акиф Бахтияр" };
    expect(responsibleNow(work, settings)).toBe("Акиф Бахтияр");
    expect(leadCard(work, settings).text).toContain("https://azpo.bitrix24.ru/crm/deal/details/512/");
    const given: LeadRow = { ...work, status: "refused", status_by: "Битрикс24", crm_person: 12, crm_name: "Гечер Елена" };
    expect(responsibleNow(given, settings)).toBe("Гечер Елена");
    for (const v of [leadCard(given, settings).text, leadCard(given, settings).html]) expect(v).not.toMatch(/Отказ|→|●/);
  });

  it("names nobody until someone is chosen in Bitrix24", () => {
    expect(responsibleNow(lead, normaliseBitrix(null))).toBeNull();
    for (const v of [leadCard(lead, normaliseBitrix(null)).text, leadCard(lead, normaliseBitrix(null)).html]) expect(v).not.toMatch(/Отвечает|РОП/);
  });

  it("hides the middle of the phone", () => {
    expect(maskPhone("+90 (504) 185 23-23")).toBe("+90 504 ••• 23-23");
    expect(maskPhone("+7 905 123-45-67")).toBe("+7 905 ••• 45-67");
    expect(maskPhone("905041852323")).toBe("+90 504 ••• 23-23");
    expect(maskPhone("+372 5123 4567")).toBe("+372 5 ••• 45-67");
    expect(maskPhone("12345")).toMatch(/^•••|\d+ •••/);
    const c = leadCard({ ...lead, message: "Мой номер 8 (905) 123-45-67, бюджет 200 000 - 300 000" }, settings);
    expect(c.text).toContain("Телефон: +7 905 ••• 45-67");
    expect(c.text).toContain("Мой номер +7 905 ••• 45-67, бюджет 200 000 - 300 000");
    for (const v of [c.html, c.text]) expect(v).not.toMatch(/1234567|123-45|tel:|wa\.me/);
  });

  it("gives a transfer to its own person", () => {
    expect(responsibleNow({ ...lead, context: "Трансфер", office: null }, settings)).toBeNull();
    expect(responsibleNow({ ...lead, context: "Трансфер", office: null }, normaliseBitrix({ transfer: { id: 3, name: "Абдулла" } }))).toBe("Абдулла");
  });
});
