import { describe, expect, it } from "vitest";
import { fromAcceptLanguage, translate } from "@/lib/admin/i18n";
import { STRINGS } from "@/lib/admin/i18n/strings";

describe("admin languages", () => {
  it("picks the browser's language the admin speaks", () => {
    expect(fromAcceptLanguage("tr-TR,tr;q=0.9,en-US;q=0.8")).toBe("tr");
    expect(fromAcceptLanguage("de-DE,de;q=0.9,en;q=0.7")).toBe("en");
    expect(fromAcceptLanguage("ru,en;q=0.8")).toBe("ru");
    expect(fromAcceptLanguage("en;q=0.5,tr;q=0.8")).toBe("tr");
    expect(fromAcceptLanguage("fr")).toBe("ru");
    expect(fromAcceptLanguage(null)).toBe("ru");
  });

  it("translates texts and fills placeholders", () => {
    expect(translate("ru", "Сохранено.")).toBe("Сохранено.");
    expect(translate("tr", "Сохранено.")).toBe("Kaydedildi.");
    expect(translate("en", "Найдено: {0}", [7])).toBe("Found: 7");
    expect(translate("ru", "Найдено: {0}", [7])).toBe("Найдено: 7");
    expect(translate("en", "Текст, которого нет в словаре")).toBe("Текст, которого нет в словаре");
  });

  it("recognises messages built elsewhere by their pattern", () => {
    expect(translate("en", "Telegram ответил ошибкой 400: Bad Request.")).toBe("Telegram returned error 400: Bad Request.");
    expect(translate("en", "Telegram ответил ошибкой 502.")).toBe("Telegram returned error 502.");
    expect(translate("tr", "Ключ OpenAI не подходит. Проверьте его в настройках ИИ.")).toBe("OpenAI anahtarı geçersiz. Yapay zekâ ayarlarında kontrol edin.");
    // a placeholder's own text is translated too
    expect(translate("en", "Источник «Hürriyet»: Лента пустая.")).toBe("Source “Hürriyet”: The feed is empty.");
    // several messages in one: sentence by sentence
    expect(translate("en", "Готово. Изменений нет.")).toBe("Done. No changes.");
  });

  it("keeps the same placeholders in every language", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const [ru, tr, en] of STRINGS) {
      expect(ph(tr), ru).toBe(ph(ru));
      expect(ph(en), ru).toBe(ph(ru));
      expect(/[А-Яа-яЁё]/.test(tr + en), ru).toBe(false);
    }
    expect(new Set(STRINGS.map(([ru]) => ru)).size).toBe(STRINGS.length);
  });
});
