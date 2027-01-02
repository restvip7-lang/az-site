import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import de from "@/lib/words/de.json";

const word = (s: string) => new RegExp(`(?<![\\wäöüßÄÖÜ])(?:${s})(?![\\wäöüßÄÖÜ])`, "u");

/** One word for one thing: [what must not appear, what the site uses]. */
const TERMS: [RegExp, string][] = [
  [/—/, "–"],
  [/\d%/, "пробел перед %"],
  [/[€$]\s?\d/, "знак валюты после числа"],
  [/\d{1,3}(?:,\d{3})+(?!\d)/, "точка для тысяч"],
  [/[«»]|“[A-Za-zÄÖÜ]/, "„…“"],
  [word("Apartments?|Appartements?|Apartements?"), "Wohnung"],
  [word("Duplex(?:e|es)?(?! genannt)"), "Maisonettewohnung"],
  [word("Türkiye"), "Türkei"],
  [word("İstanbul"), "Istanbul"],
  [word("Cleopatra"), "Kleopatra"],
  [word("Aufenthaltsgenehmigung(?:en)?|Ikamet"), "Aufenthaltserlaubnis"],
  [word("Titelurkunde"), "Tapu (Eigentumsurkunde)"],
  [word("Swimmingpools?|Hallenbad"), "Pool, Innenpool"],
  [word("Gym|Fitnesscenter"), "Fitnessraum"],
  [word("Security"), "Sicherheitsdienst"],
  [word("Lifte?"), "Aufzug"],
  [word("Entwicklers?|Developer"), "Bauträger"],
  [word("Managers?|Spezialist(?:en)?"), "AZPO-Experte"],
  [word("Favoriten"), "Merkliste"],
  [word("Distrikte?n?"), "Stadtteil, Landkreis"],
  [word("(?:Wohnk|K)omplexe?[sn]?"), "Wohnanlage"],
  [word("unverbaubare?[rn]?"), "Meerblick"],
  [word("[Dd]u|[Dd]eine?[nrs]?|[Dd]ir|[Dd]ich"), "Sie"],
  [word("Kargicak|Konyaalti|Muratpasa|Gazipasa|Konakli|Demirtas|Dosemealti|Incekum|Besiktas|Sisli|Kadikoy|Uskudar"), "турецкое написание"],
  [word("the|and|with|from|your"), "английский текст"],
];

const SRC = join(import.meta.dirname, "../src");
const files = (d: string): string[] => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? files(join(d, n)) : [join(d, n)]));

/** Every German text in the code: the files of lib/de, the page for Germany and { de: … } beside the other languages. */
function* germanTexts(): Generator<[at: string, text: string]> {
  for (const [en, t] of Object.entries(de as Record<string, string>)) yield [`de.json «${en.slice(0, 40)}»`, t];
  for (const f of files(SRC).filter((f) => /\.tsx?$/.test(f) && !/[\\/]admin[\\/]|ai-search|germany[\\/]ru/.test(f))) {
    const whole = /[\\/]lib[\\/](?:de[\\/]|germany[\\/]de\.ts)/.test(f);
    const src = readFileSync(f, "utf8");
    if (!whole && !/\bde: /.test(src)) continue;
    const file = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true);
    const out: [string, string][] = [];
    const visit = (n: ts.Node, on: boolean) => {
      if (ts.isImportDeclaration(n)) return;
      const german = on || (ts.isPropertyAssignment(n) && n.name.getText(file) === "de");
      if (german && (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n))) out.push([`${f.slice(SRC.length + 1)}:${file.getLineAndCharacterOfPosition(n.getStart(file)).line + 1}`, n.text]);
      ts.forEachChild(n, (x) => visit(x, german));
    };
    visit(file, whole);
    yield* out;
  }
}

describe("German terms", () => {
  it("keeps one term for one thing on every page", () => {
    const found: string[] = [];
    for (const [at, t] of germanTexts()) for (const [bad, good] of TERMS) if (bad.test(t) && !/^[\w./-]+$/.test(t)) found.push(`${at} «${t.match(bad)?.[0]}» → ${good}: ${t.slice(Math.max(0, t.search(bad) - 30), t.search(bad) + 40)}`);
    expect(found).toEqual([]);
  });
});
