#!/usr/bin/env node
// Собирает lib/ из src/*.ss.
//
// Сборка идёт в два прохода: сначала имеющимся транслятором, потом только что собранным.
// Результаты обязаны совпасть байт в байт: транслятор воспроизводит сам себя.
//
//   node scripts/build.js [каталог транслятора]    по умолчанию lib/

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "src");

// Загружает транслятор из каталога: собранный (.js) или на TypeScript (.ts).
export async function load(dir) {
  const ext = existsSync(join(dir, "anuvada.js")) ? ".js" : ".ts";
  const module = (name) => import(pathToFileURL(join(dir, name + ext)).href);
  return { ...(await module("anuvada")), ...(await module("karma")), ...(await module("mantra")), ...(await module("panini")), ...(await module("nighantu")) };
}

// Переводит src/*.ss в JavaScript транслятором из compilerDir.
export async function build(compilerDir, outDir) {
  const { toJs, strip } = await load(compilerDir);
  mkdirSync(outDir, { recursive: true });
  const files = [];
  for (const file of readdirSync(src).filter((name) => name.endsWith(".ss")).sort()) {
    const result = toJs(readFileSync(join(src, file), "utf8"), { ext: ".js" });
    const name = file.replace(/\.ss$/, ".js");
    writeFileSync(join(outDir, name), result.typed ? strip(result.code) : result.code);
    files.push(name);
  }
  return files;
}

// Два прохода, сверка и установка в lib/.
export async function rebuild(compilerDir) {
  const stage1 = join(root, "build/stage1");
  const stage2 = join(root, "build/stage2");
  const files = await build(compilerDir, stage1);
  await build(stage1, stage2);
  for (const file of files) {
    if (readFileSync(join(stage1, file), "utf8") !== readFileSync(join(stage2, file), "utf8")) {
      throw new Error(`неподвижная точка не достигнута: ${file} различается между проходами (build/stage1 и build/stage2)`);
    }
  }
  mkdirSync(join(root, "lib"), { recursive: true });
  for (const file of files) writeFileSync(join(root, "lib", file), readFileSync(join(stage1, file)));
  console.log(`सिद्धम्: lib/ собран из src/ (модулей: ${files.length}), транслятор воспроизвёл сам себя.`);
}

if (import.meta.main) {
  await rebuild(resolve(process.argv[2] ?? join(root, "lib")));
}
