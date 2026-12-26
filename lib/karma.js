// कर्म — действие и его плоды: исполнение программ на Санскрипте.

import { readFileSync } from "node:fs";
import { registerHooks, stripTypeScriptTypes } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { inspect } from "node:util";
import { toJs } from "./anuvada.js";
                                               
import { Dosha } from "./lipi.js";

// Срезает типы TypeScript, сохраняя позиции; заодно проверяет синтаксис.
export function strip(code        )         {
  return stripTypeScriptTypes(code, { mode: "strip" });
}

// Готовит модуль к исполнению: номера строк совпадают с .ss, типы срезаны.
export function compile(ss        )             {
  const result = toJs(ss, { preserveLines: true, ext: null });
  if (result.typed) result.code = strip(result.code);
  return result;
}

let installed = false;

// Учит Node загружать файлы .ss, в том числе через आवाहन из других модулей.
export function installHooks()       {
  if (installed) return;
  installed = true;
  registerHooks({
    load(url        , context     , nextLoad     ) {
      const parsed = new URL(url);
      if (parsed.protocol !== "file:" || !parsed.pathname.endsWith(".ss")) return nextLoad(url, context);
      parsed.search = "";
      parsed.hash = "";
      const path = fileURLToPath(parsed);
      try {
        const compiled = compile(readFileSync(path, "utf8"));
        // мандала стёрта: от модуля ничего не осталось
        const source = compiled.closing === "gate" ? "" : compiled.code;
        return { format: "module", shortCircuit: true, source };
      } catch (error) {
        if (error instanceof Dosha) error.message = `${path}: ${error.message}`;
        throw error;
      }
    },
  });
}

// кадры стека, принадлежащие самому Санскрипту и Node: в хвосте стека они только мешают
const OWN = [new URL(".", import.meta.url).href, new URL("../bin/", import.meta.url).href, "node:internal"];

function stack(error       )         {
  const lines = (error.stack ?? String(error)).split("\n");
  while (lines.length > 1 && lines[lines.length - 1].startsWith("    at ") && OWN.some((own) => lines[lines.length - 1].includes(own))) {
    lines.pop();
  }
  return lines.join("\n");
}

export function formatKarma(error         )         {
  if (error instanceof Dosha) return `व्याकरणदोष: ${error.message}`;
  if (error instanceof RangeError && /call stack/i.test(error.message)) {
    const frames = stack(error).split("\n").filter((line) => line.startsWith("    at ")).join("\n");
    return `संसार: колесо перерождений не остановилось — переполнение стека\n${frames}`;
  }
  if (error instanceof Error) return `कर्मफल: ${stack(error)}`;
  return `कर्मफल: ${inspect(error)}`;
}

// Исполняет файл .ss. Плохая карма выставляет код выхода 1.
export async function run(file        , args          )                {
  const path = resolve(file);
  let compiled            ;
  try {
    compiled = compile(readFileSync(path, "utf8"));
    if (compiled.closing === "gate") {
      strip(compiled.code);
      console.log("शून्यता: мандала завершена и стёрта — программа проверена, но не исполнена.");
      return;
    }
  } catch (error) {
    console.error(formatKarma(error));
    process.exitCode = 1;
    return;
  }

  installHooks();
  process.argv = [process.argv[0], path, ...args];
  const immortal = compiled.mantras.includes("mrityunjaya");
  if (!immortal) {
    for (const event of ["uncaughtException", "unhandledRejection"]) {
      process.on(event, (error         ) => {
        console.error(formatKarma(error));
        process.exit(1);
      });
    }
  }

  // джапа: мантру повторяют 108 раз, по числу бусин в чётках
  const times = compiled.mantras.includes("japa") ? 108 : 1;
  const url = pathToFileURL(path).href;
  for (let i = 0; i < times; i++) {
    try {
      await import(i === 0 ? url : `${url}?japa=${i}`);
    } catch (error) {
      console.error(formatKarma(error));
      if (!immortal) {
        process.exitCode = 1;
        return;
      }
    }
  }
}
