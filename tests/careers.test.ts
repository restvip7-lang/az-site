import { describe, expect, it } from "vitest";
import { parseApplication, parseResume } from "@/lib/applications";
import { fileSize, lines, resumeExt, vacancyIn, type VacancyRow } from "@/lib/careers";
import { recipientsFor } from "@/lib/notify/send";
import type { NotifySettings, Recipient } from "@/lib/notify/types";
import { vacancyLd } from "@/lib/vacancies";

const form = (fields: Record<string, string>) => ({ get: (k: string) => fields[k] ?? null });
const good = { name: " Анна  Петрова ", phone: "+90 555 111 22 33", consent: "1", message: "Пять лет продаю квартиры в Алании." };

const row: VacancyRow = {
  id: 7, slug: "menedzher", status: "open", office: "both", employment: "full", posted: "2026-12-28",
  title: "Менеджер", schedule: "5 дней в неделю", salary: "", intro: "Показы и сделки", duties: "• Показывать объекты\n\n- Вести <сделку>", wanted: "", terms: "Офис у моря",
  title_en: "", schedule_en: "", salary_en: "", intro_en: "", duties_en: "", wanted_en: "", terms_en: "",
};

describe("applications for a job", () => {
  it("tidies the fields and keeps the vacancy", () => {
    expect(parseApplication(form({ ...good, vacancy: "7", lang: "en" }), false)).toEqual({
      application: { name: "Анна Петрова", phone: "+90 555 111 22 33", email: undefined, message: good.message, lang: "en", vacancyId: 7 },
    });
    expect(parseApplication(form({ ...good, vacancy: "" }), false)).toMatchObject({ application: { vacancyId: null } });
  });

  it("asks for a CV or a few words, for contacts and for the consent", () => {
    expect(parseApplication(form({ ...good, message: "" }), false)).toHaveProperty("error");
    expect(parseApplication(form({ ...good, message: "" }), true)).toHaveProperty("application");
    expect(parseApplication(form({ ...good, name: "А" }), true)).toHaveProperty("error");
    expect(parseApplication(form({ ...good, phone: "12345" }), true)).toHaveProperty("error");
    expect(parseApplication(form({ ...good, email: "anna@" }), true)).toHaveProperty("error");
    expect(parseApplication(form({ ...good, consent: "" }), true)).toHaveProperty("error");
  });

  it("takes a file by what is inside it, not by its name", () => {
    expect(parseResume("Резюме Анны.PDF", Buffer.from("%PDF-1.7 …"))).toMatchObject({ resume: { name: "Резюме Анны.pdf", ext: "pdf" } });
    expect(parseResume("cv.pdf", Buffer.from("<html><script>alert(1)</script>"))).toHaveProperty("error");
    expect(parseResume("cv.docx", Buffer.from("PK\u0003\u0004 word/document.xml"))).toHaveProperty("resume");
    expect(parseResume("cv.docx", Buffer.from("PK\u0003\u0004 word/document.xml word/vbaProject.bin"))).toHaveProperty("error");
    expect(parseResume("cv.exe", Buffer.from("MZ"))).toHaveProperty("error");
    expect(parseResume("../../a\"b\r\n.pdf", Buffer.from("%PDF-"))).toMatchObject({ resume: { name: "ab.pdf" } });
  });

  it("knows the kinds of files and writes their size", () => {
    expect(resumeExt("photo.JPEG")).toBe("jpg");
    expect(resumeExt("resume")).toBeNull();
    expect(fileSize(1.4 * 1024 * 1024, "ru")).toBe("1,4 МБ");
    expect(fileSize(320 * 1024, "en")).toBe("320 KB");
  });
});

describe("vacancies", () => {
  it("shows a vacancy only in the languages it is written in", () => {
    expect(vacancyIn(row, "en")).toBeNull();
    expect(vacancyIn({ ...row, title_en: "Manager", duties_en: "Show homes" }, "en")).toMatchObject({ title: "Manager", duties: ["Show homes"], terms: [] });
    expect(lines("• Один\n\n  - Два\n— Три")).toEqual(["Один", "Два", "Три"]);
  });

  it("describes it for search engines", () => {
    const ld = vacancyLd(vacancyIn(row, "ru")!, "ru", { duties: "Обязанности", wanted: "Требования", terms: "Условия" });
    expect(ld).toMatchObject({ "@type": "JobPosting", title: "Менеджер", datePosted: "2026-12-28", employmentType: "FULL_TIME" });
    expect(ld.jobLocation).toHaveLength(2);
    expect(ld.description).toContain("<li>Вести &lt;сделку&gt;</li>");
    expect(ld.description).not.toContain("Требования");
  });
});

describe("who hears about an application", () => {
  const r = (id: string, channel: Recipient["channel"], events: Recipient["events"]): Recipient => ({ id, channel, address: id, label: "", events, on: true });
  const s = (recipients: Recipient[]): NotifySettings => ({ recipients, mail: { tenant: "", clientId: "", from: "" }, bot: "" });

  it("is whoever is ticked for it", () => {
    expect(recipientsFor(s([r("hr@azpo.com", "email", ["job"]), r("info@azpo.ru", "email", ["lead"])]), "job").map((x) => x.address)).toEqual(["hr@azpo.com"]);
  });

  it("is the company's mailbox for them while nobody is ticked, never the leads' chat", () => {
    expect(recipientsFor(s([r("-100", "telegram", ["lead"]), r("info@azpo.ru", "email", ["lead"])]), "job")).toEqual([{ channel: "email", address: "info@azpo.com" }]);
    expect(recipientsFor(s([]), "job")).toEqual([{ channel: "email", address: "info@azpo.com" }]);
  });
});
