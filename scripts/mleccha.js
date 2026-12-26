#!/usr/bin/env node
// Млеччха — варвар, не знающий санскрита. Для него исходники транслятора выдаются на TypeScript.
//
//   node scripts/mleccha.js export    src/*.ss → build/ts/*.ts
//   node scripts/mleccha.js import    build/ts/*.ts → src/*.ss, затем пересборка lib/
//
// import переводит исходники транслятором из build/ts, то есть уже изменённым.
// Поэтому так меняют и сам словарь: правят build/ts/nighantu.ts, и import
// переписывает на новые слова и src/*.ss, и examples/*.ss.
// В примерах словарные слова, не сменившие значения, не трогаются.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { load, rebuild, root } from "./build.js";

const src = join(root, "src");
const ts = join(root, "build/ts");
const examples = join(root, "examples");
const list = (dir, ext) => readdirSync(dir).filter((name) => name.endsWith(ext)).sort();

const command = process.argv[2];
if (command === "export") {
  const { toJs } = await load(join(root, "lib"));
  mkdirSync(ts, { recursive: true });
  for (const file of list(src, ".ss")) {
    writeFileSync(join(ts, file.replace(/\.ss$/, ".ts")), toJs(readFileSync(join(src, file), "utf8")).code);
  }
  console.log(`Исходники транслятора на TypeScript: build/ts/ (файлов: ${list(ts, ".ts").length}).`);
} else if (command === "import") {
  const old = await load(join(root, "lib"));
  const neu = await load(ts);
  for (const file of list(ts, ".ts")) {
    writeFileSync(join(src, file.replace(/\.ts$/, ".ss")), neu.fromJs(readFileSync(join(ts, file), "utf8"), { typed: true }));
  }
  // примеры: словарное слово, не сменившее значения, остаётся как есть — так выживают синонимы;
  // всё остальное переводится заново, мантры остаются на местах
  const meaning = (compiler, word) => {
    try {
      return compiler.bodyToJs(word, null);
    } catch {
      return null;
    }
  };
  const mantraById = new Map(neu.MANTRAS.map((mantra) => [mantra.id, mantra.text]));
  for (const file of list(examples, ".ss")) {
    const { mantras, body, closing } = old.parseSs(readFileSync(join(examples, file), "utf8"));
    const header = mantras.map((mantra) => mantraById.get(mantra.id) + "\n").join("");
    let renamed = "";
    for (const token of old.lex(body, "ss")) {
      const js = token.type === "word" ? old.bodyToJs(token.text, null) : null;
      const kept = js === null || (neu.SS_WORDS.has(token.text.normalize("NFC")) && meaning(neu, token.text) === js);
      renamed += kept ? token.text : neu.bodyToSs(js, null);
    }
    writeFileSync(join(examples, file), header + renamed + neu.CLOSINGS[closing] + "\n");
  }
  await rebuild(ts);
} else {
  console.error("Использование: node scripts/mleccha.js export | import");
  process.exitCode = 1;
}
