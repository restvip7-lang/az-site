import { describe, expect, it } from "vitest";
import { normaliseBitrix } from "@/lib/bitrix/types";
import { leadCard, pressed, responsibleNow } from "@/lib/lead-card";
import type { LeadRow } from "@/lib/leads";
import { objectOfLead, officeOfCity, officeOfLead } from "@/lib/offices";

const settings = normaliseBitrix({ on: true, portal: "azpo.bitrix24.ru", heads: { antalya: { id: 9, name: "Бахтияр Акиф" } } });
const lead: LeadRow = {
  id: 157, created_at: new Date("2026-12-27T13:20:00Z"), name: "Иван <b>", phone: "+7 905 123-45-67", message: undefined, context: "просмотр объекта ID 147 — Квартира & море",
  page: "/ru/turkey/antalya/az00147/", lang: "ru", source: null, status: "new", notified: true, flag: null, office: "antalya", taken_by: null, status_by: null, status_at: null,
  crm_state: null, crm_deal: null, crm_error: null, crm_person: null, crm_name: null,
};
const o = { settings, adminUrl: "https://azpo.ru/admin/leads/", buttons: true };
const data = (l: LeadRow) => leadCard(l, o).buttons.flat().map((b) => b.callback_data).filter(Boolean);

describe("the office of a lead", () => {
  it("comes from the page, then from the subject", () => {
    expect(officeOfLead({ page: "/ru/turkey/alanya/mahmutlar/", context: "Квартиры в Анталии" })).toBe("alanya");
    expect(officeOfLead({ page: "/en/turkey/belek/az00001/" })).toBe("antalya");
    expect(officeOfLead({ page: "/ru/", context: "Персональная подборка; Где: Анталия" })).toBe("antalya");
    expect(officeOfLead({ page: "/ru/blog/x/", context: "Алания или Анталия: где жить" })).toBeNull();
    expect(officeOfLead({ page: "/ru/turkey/istanbul/", context: "Квартиры в Стамбуле" })).toBeNull();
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
  it("shows a new lead with its responsible person and a WhatsApp button", () => {
    const c = leadCard(lead, o);
    expect(c.html).toContain("<h3>Заявка №157 · Новая</h3>");
    expect(c.html).toContain("Иван &lt;b&gt;");
    expect(c.html).toContain("Квартира &amp; море");
    expect(c.html).toContain("<b>РОП Анталии · Бахтияр Акиф</b>");
    expect(c.html).toContain('url="https://wa.me/79051234567"');
    expect(c.html).toContain("<b>● Новая</b> → В работе → Показ → Сделка");
    expect(c.text).toContain("Время: 27.12, 16:20");
    expect(data(lead)).toEqual(["lead:157:in_work", "lead:157:showing", "lead:157:deal", "lead:157:refused"]);
    expect(leadCard(lead, { ...o, buttons: false }).buttons).toEqual([[{ text: "Все заявки", url: o.adminUrl }]]);
  });

  it("shows who has it and where it is", () => {
    const at = new Date("2026-12-27T14:00:00Z");
    const work: LeadRow = { ...lead, status: "in_work", taken_by: "Наталия", status_by: "Наталия", status_at: at, crm_state: "sent", crm_deal: "512", crm_person: 9, crm_name: "Бахтияр Акиф" };
    expect(responsibleNow(work, settings)).toBe("РОП Анталии · Бахтияр Акиф");
    expect(leadCard(work, o).text).toContain("В работе у: Наталия");
    expect(leadCard(work, o).text).toContain("https://azpo.bitrix24.ru/crm/deal/details/512/");
    const given: LeadRow = { ...work, status: "refused", status_by: "Битрикс24", crm_person: 12, crm_name: "Елена Гечер" };
    expect(responsibleNow(given, settings)).toBe("Елена Гечер");
    expect(leadCard(given, o).text).toContain("Отказ: Битрикс24, 27.12, 17:00");
    expect(leadCard(given, o).html).toContain("<b>● Отказ</b>");
    expect(leadCard(given, o).buttons[0]).toEqual([{ text: "Вернуть в работу", style: "primary", callback_data: "lead:157:in_work" }]);
  });

  it("gives a transfer to its own person", () => {
    expect(responsibleNow({ ...lead, context: "Трансфер", office: null }, settings)).toBe("не назначен");
    expect(responsibleNow({ ...lead, context: "Трансфер", office: null }, normaliseBitrix({ transfer: { id: 3, name: "Абдулла" } }))).toBe("Абдулла");
  });

  it("reads only its own buttons", () => {
    expect(pressed("lead:157:deal")).toEqual({ id: 157, status: "deal" });
    for (const bad of ["lead:157:spam", "lead:x:deal", "lead:157:deal:1", "", undefined, 5]) expect(pressed(bad)).toBeNull();
  });
});
