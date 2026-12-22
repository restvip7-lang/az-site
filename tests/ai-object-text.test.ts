import { describe, expect, it } from "vitest";
import { objectFacts, objectPrompt, objectSystem, readObjectTexts } from "@/lib/ai/object-text";

const fields = {
  is_project: "0", title: "Квартира у моря", city: "alanya", district: "Mahmutlar", types: ["Квартиры"], layouts: ["2+1"],
  area: "110", price: "185000", currency: "EUR", features: ["Открытый бассейн", "Фитнес"], dist_sea: "300", dist_sea_unit: "m",
  dist_airport: "", installments: "",
};

describe("object facts for the AI", () => {
  it("lists only what is filled in, with the chosen place names", () => {
    const f = objectFacts(fields, { city: "Алания", district: "Махмутлар" });
    expect(f).toContain("Город: Алания");
    expect(f).toContain("Район: Махмутлар");
    expect(f).toContain("Планировки (спальни+гостиные): 2+1");
    expect(f).toContain("Цена: 185000 евро");
    expect(f).toContain("До моря: 300 м");
    expect(f.join("\n")).not.toMatch(/аэропорт|Рассрочка/);
  });
  it("names a project's title as the complex name", () => {
    expect(objectFacts({ ...fields, is_project: "1", title: "ЖК Sea Pearl" })).toContain("Название комплекса: ЖК Sea Pearl");
  });
});

describe("object prompts", () => {
  const texts = { ru: { title: "Кв", description: "Хорошая квартира" }, en: { title: "", description: "" } };
  it("adds the company's rules to the built-in ones", () => {
    expect(objectSystem("")).not.toContain("Дополнительные правила");
    expect(objectSystem("Пишем на «вы».")).toContain("Дополнительные правила компании:\nПишем на «вы».");
  });
  it("gives the manager's text when improving or translating, and not when writing", () => {
    expect(objectPrompt("write", ["Город: Алания"], texts, "ru")).not.toContain("Хорошая квартира");
    expect(objectPrompt("improve", ["Город: Алания"], texts, "ru")).toContain("Хорошая квартира");
    expect(objectPrompt("translate", [], texts, "ru")).toContain("английский");
  });
  it("accepts only a complete answer", () => {
    const ok = { ru: { title: "А", description: "Текст\n\n\n\nещё" }, en: { title: "B", description: "Text" } };
    expect(readObjectTexts(ok)?.ru.description).toBe("Текст\n\nещё");
    expect(readObjectTexts({ ru: ok.ru })).toBeNull();
    expect(readObjectTexts({ ...ok, en: { title: "B", description: " " } })).toBeNull();
  });
});
