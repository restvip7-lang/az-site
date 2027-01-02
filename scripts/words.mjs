// Takes from src/lib/words/<lang>.json the texts that the browser needs (string literals of the modules reachable from
// client components) and writes src/lib/words/<lang>-client.json. Run after editing them: node scripts/words.mjs
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

const SRC = resolve(import.meta.dirname, "../src");
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(n) ? [p] : []; });
const find = (p) => [p, `${p}.ts`, `${p}.tsx`, join(p, "index.ts"), join(p, "index.tsx")].find((f) => existsSync(f) && statSync(f).isFile());

export function clientWords(lang) {
  const all = JSON.parse(readFileSync(join(SRC, `lib/words/${lang}.json`), "utf8"));
  const used = new Set();
  const seen = new Set();
  const queue = walk(SRC).filter((f) => !/[\\/]admin[\\/]/.test(f) && /^\s*(\/\/.*\n|\/\*[\s\S]*?\*\/\s*)*["']use client["']/.test(readFileSync(f, "utf8")));
  while (queue.length) {
    const f = queue.pop();
    if (seen.has(f) || !/\.tsx?$/.test(f)) continue;
    seen.add(f);
    const s = ts.createSourceFile(f, readFileSync(f, "utf8"), ts.ScriptTarget.Latest, false, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n) => {
      if (ts.isStringLiteralLike(n) && Object.hasOwn(all, n.text)) used.add(n.text);
      ts.forEachChild(n, visit);
    };
    visit(s);
    for (const st of s.statements) {
      if (!(ts.isImportDeclaration(st) || ts.isExportDeclaration(st)) || !st.moduleSpecifier || st.importClause?.isTypeOnly || st.isTypeOnly) continue;
      const m = st.moduleSpecifier.text;
      const p = m.startsWith("@/") ? find(join(SRC, m.slice(2))) : m.startsWith(".") ? find(resolve(dirname(f), m)) : null;
      if (p) queue.push(p);
    }
  }
  return Object.fromEntries(Object.entries(all).filter(([k]) => used.has(k)));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  for (const lang of ["fa", "de"]) writeFileSync(join(SRC, `lib/words/${lang}-client.json`), JSON.stringify(clientWords(lang), null, 0).replace(/","/g, '",\n"') + "\n");
