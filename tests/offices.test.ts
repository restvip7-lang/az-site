import { describe, expect, it } from "vitest";
import { seedOffice, teamSeed } from "@/lib/content";
import { LANGS } from "@/lib/langs";
import { officeOfLead, officeOfText } from "@/lib/offices";
import { jobRank } from "@/lib/team";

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
    for (const l of LANGS) expect(officeOfLead({ page: `/${l}/turkey/alanya/center/` }), l).toBe("alanya");
  });
});

describe("offices of the starting team", () => {
  const names = (office: string) => teamSeed().filter((m) => [office, "both"].includes(seedOffice(m.photo))).sort((a, b) => jobRank(a) - jobRank(b)).map((m) => m.name);
  it("puts people on the pages of their offices by job", () => {
    expect(names("alanya")).toEqual(["Расул Чечен", "Хайри Йылдырым", "Шуле Гюнал", "Наталия Юдакова", "Елена Мирошник", "Умут Гюнал", "Джафер Дуран", "Андрей Касимов"]);
    expect(names("antalya")).toEqual(["Расул Чечен", "Муслим Шаруддин", "Бахтияр Акиф", "Григорий Лазарев", "Магомед Оздомиров", "Абдулла Дурсун"]);
  });
});
