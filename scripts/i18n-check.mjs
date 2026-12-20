#!/usr/bin/env node
/**
 * Checks the Urdu website (npm run i18n:check):
 *  1. every t("...") / tk("...") key has an Urdu entry in the catalogue for its area;
 *  2. no English text is left in JSX or in aria-label / placeholder / title / alt outside t();
 *  3. no physical left/right classes or CSS properties remain (they do not mirror in Urdu).
 * Sentence-like string literals outside t()/tk() are listed as warnings to review.
 * A line containing "i18n-ignore" is skipped. Exit code 1 when a check fails.
 * Usage: node scripts/i18n-check.mjs [public|farm|admin ...] [--warn]
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const AREAS = {
  public: { dirs: ["app/(public)", "components/public", "components/brand", "components/i18n", "lib/plans.ts", "lib/api/webauth.ts", "lib/api/public.ts", "lib/validation.ts"], css: ["styles/public.css", "styles/launch.css"], dicts: ["common", "public"] },
  // farm: { dirs: ["app/farm", "components/farm"], css: ["styles/farm.css", "styles/map.css"], dicts: ["common", "farm"] },
  // admin: { dirs: ["app/admin", "components/admin", "components/console"], css: ["styles/admin.css", "styles/console-theme.css"], dicts: ["common", "admin"] },
  // The console kit and its styles are shared by both workspaces, so they have an area (and a catalogue) of their own.
  console: { dirs: ["components/console", "lib/console", "components/i18n"], css: ["styles/admin.css", "styles/console-theme.css"], dicts: ["common", "console"] },
  farm: { dirs: ["app/farm", "components/farm", "lib/farm"], css: ["styles/farm.css", "styles/map.css"], dicts: ["common", "console", "farm"] },
  admin: { dirs: ["app/admin", "components/admin"], css: [], dicts: ["common", "console", "admin"] },
};
const args = process.argv.slice(2);
const want = args.filter((a) => AREAS[a]);
const showWarn = args.includes("--warn");
/** --keys: print only the missing keys, in full, as JSON (to add them to the catalogue). */
const keysOnly = args.includes("--keys");
const areas = want.length ? want : Object.keys(AREAS);

const ATTRS = new Set(["aria-label", "placeholder", "title", "alt", "aria-description", "aria-valuetext", "label"]);
const KEEP = /^(?:CowSync|COWSYNC|©|·|LSD|FMD|PDF|CSV|XLSX|Excel|OK|ID|GPS|IoT|Rs|km|kg|L|°C|bpm|SpO₂|%|\W+|\d[\d\s.,:%/-]*|[\d.]+ ?(?:bpm|°C|%|km|kg|L|m|s|h)|CS-\d+|[\w.+-]+@[\w.-]+)$/;
const WORDS = /[A-Za-z]{2,}/;
/** Text already in Urdu script (an Urdu-only branch) is not English left behind. */
const URDU = /[\u0600-\u06FF]/;
const PHYS_CLASS = /(?:^|[\s"'`:])-?(?:ml|mr|pl|pr|left|right|text-left|text-right|rounded-[lr]|rounded-[tb][lr]|border-[lr]|space-x|float-left|float-right|origin-(?:top|bottom)-(?:left|right))(?:-[\w./[\]%-]+)?(?=[\s"'`]|$)/;
const PHYS_CSS = /(?:^|[;{\s])(?:margin-left|margin-right|padding-left|padding-right|border-left|border-right|border-top-left|border-top-right|border-bottom-left|border-bottom-right|left|right)\s*:|text-align:\s*(?:left|right)\b|float:\s*(?:left|right)\b/;

function walk(dir, out = []) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  if (fs.statSync(abs).isFile()) return [...out, dir];
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx|ts)$/.test(e.name)) out.push(p);
  }
  return out;
}

function loadDict(name) {
  const file = path.join(ROOT, "lib/i18n/ur", `${name}.ts`);
  const keys = new Set();
  if (!fs.existsSync(file)) return keys;
  const sf = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
  const visit = (n) => {
    if (ts.isPropertyAssignment(n) && (ts.isStringLiteral(n.name) || ts.isIdentifier(n.name))) keys.add(n.name.text);
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return keys;
}

const lineOf = (sf, n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line;
let failed = 0;

for (const area of areas) {
  const { dirs, css, dicts } = AREAS[area];
  const dict = new Set(dicts.flatMap((d) => [...loadDict(d)]));
  const missing = new Map();
  const text = [];
  const phys = [];
  const warn = [];
  for (const file of dirs.flatMap((d) => walk(d))) {
    const src = fs.readFileSync(path.join(ROOT, file), "utf8");
    if (src.includes("i18n-ignore-file")) continue; // retired code that no page reaches
    const lines = src.split("\n");
    const ignored = (i) => lines[i]?.includes("i18n-ignore");
    const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (n) => {
      const ln = lineOf(sf, n);
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && ["t", "tk", "tr"].includes(n.expression.text) && n.arguments[0]) {
        const a = n.arguments[0];
        // if (… && !dict.has(a.text) && !ignored(ln)) …
        // A key is always checked, even on an i18n-ignore line: the comment is for English left as is on purpose
        // (a medicine name), not for the translated text next to it.
        if ((ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) && !dict.has(a.text)) missing.set(a.text, `${file}:${ln + 1}`);
        n.arguments.slice(1).forEach(visit); // tr("{x}", { x: tr("…") }): check the nested keys too
        return; // the key itself is not English left behind
      }
      // f.plural(n, "cow", "cows"): both nouns are catalogue keys.
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === "plural") {
        for (const a of n.arguments.slice(1))
          if ((ts.isStringLiteral(a) || ts.isNoSubstitutionTemplateLiteral(a)) && !dict.has(a.text)) missing.set(a.text, `${file}:${ln + 1}`);
        if (n.arguments.length === 2 && ts.isStringLiteral(n.arguments[1]) && !dict.has(n.arguments[1].text + "s")) missing.set(n.arguments[1].text + "s", `${file}:${ln + 1}`);
        return;
      }
      if (ts.isJsxText(n)) {
        const s = n.text.replace(/\s+/g, " ").trim();
        if (s && WORDS.test(s) && !URDU.test(s) && !KEEP.test(s) && !ignored(ln)) text.push(`${file}:${ln + 1}  ${s.slice(0, 70)}`);
      }
      if (ts.isJsxAttribute(n) && ATTRS.has(n.name.getText(sf)) && n.initializer && ts.isStringLiteral(n.initializer)) {
        const s = n.initializer.text;
        if (WORDS.test(s) && !KEEP.test(s) && !ignored(ln)) text.push(`${file}:${ln + 1}  ${n.name.getText(sf)}="${s.slice(0, 60)}"`);
      }
      if (ts.isJsxAttribute(n) && n.name.getText(sf) === "className") {
        const raw = n.initializer ? n.initializer.getText(sf) : "";
        if (PHYS_CLASS.test(raw) && !ignored(ln)) phys.push(`${file}:${ln + 1}  ${raw.slice(0, 90)}`);
      }
      if (showWarn && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && /^[A-Z][a-z']+(?: [A-Za-z'’,.?!-]+){1,}[.?!]?$/.test(n.text)) {
        const p = n.parent;
        const inImport = ts.isImportDeclaration(p) || ts.isExportDeclaration(p);
        const inAttr = ts.isJsxAttribute(p) && !ATTRS.has(p.name.getText(sf));
        if (!inImport && !inAttr && !ignored(ln)) warn.push(`${file}:${ln + 1}  "${n.text.slice(0, 70)}"`);
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
  }
  for (const c of css) {
    const abs = path.join(ROOT, c);
    if (!fs.existsSync(abs)) continue;
    fs.readFileSync(abs, "utf8").split("\n").forEach((l, i) => {
      if (PHYS_CSS.test(l) && !l.includes("i18n-ignore")) phys.push(`${c}:${i + 1}  ${l.trim().slice(0, 90)}`);
    });
  }
  if (keysOnly) {
    console.log(JSON.stringify([...missing.keys()], null, 1));
    continue;
  }
  const bad = missing.size + text.length + phys.length;
  failed += bad;
  console.log(`\n== ${area}: ${missing.size} keys without Urdu, ${text.length} English strings outside t(), ${phys.length} physical left/right${showWarn ? `, ${warn.length} warnings` : ""}`);
  for (const [k, where] of missing) console.log(`  missing  ${where}  "${k.slice(0, 80)}"`);
  for (const s of text) console.log(`  text     ${s}`);
  for (const s of phys) console.log(`  physical ${s}`);
  if (showWarn) for (const s of warn) console.log(`  warn     ${s}`);
}
process.exit(failed ? 1 : 0);
