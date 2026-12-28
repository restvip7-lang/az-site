import { describe, expect, it } from "vitest";
import { seedOffice, teamSeed } from "@/lib/content";
import { officeOfLead, officeOfText } from "@/lib/offices";

describe("office named in a text", () => {
  it("reads it from a job title", () => {
    expect(officeOfText("Директор Аланийского офиса")).toBe("alanya");
    expect(officeOfText("Руководитель отдела продаж в Анталии")).toBe("antalya");
    expect(officeOfText("Эксперт по недвижимости")).toBeNull();
    expect(officeOfText("Офисы в Алании и Анталии")).toBeNull();
  });
  it("sends a meeting request to the office it is about", () => {
    expect(officeOfLead({ page: "/ru/contacts/alanya/", context: "Встреча в офисе в Алании" })).toBe("alanya");
    expect(officeOfLead({ page: "/en/contacts/antalya/", context: "A meeting at the Antalya office" })).toBe("antalya");
  });
});

describe("offices of the starting team", () => {
  it("puts people on the pages of their offices", () => {
    expect(teamSeed().filter((m) => seedOffice(m.photo) === "alanya")).toHaveLength(7);
    expect(teamSeed().filter((m) => seedOffice(m.photo) === "antalya").map((m) => m.name)).toEqual(["Абдулла Дурсун", "Бахтияр Акиф", "Григорий Лазарев", "Муслим Шаруддин", "Магомед Оздомиров"]);
  });
});
