// Командная строка Санскрипта.

import { readFileSync, writeFileSync } from "node:fs";
import { fromJs, toJs } from "./anuvada.js";
import { chandas } from "./chandas.js";
import { formatKarma, run, strip } from "./karma.js";
import { GATE } from "./mantra.js";
import { pada, samhita } from "./patha.js";
import { upanishad } from "./upanishad.js";

const HELP = `ॐ Санскрипт — TypeScript на деванагари

  ssc run <файл.ss> [аргументы]     исполнить программу
  ssc to-js <файл.ss> [-o файл]     перевести на JavaScript/TypeScript
         --strip                    срезать типы: на выходе всегда JavaScript
  ssc from-js <файл.js|.ts> [-o файл]  перевести на Санскрипт
  ssc samhita <файл.ss> [-o файл]   слитное чтение: минифицировать
  ssc pada <файл.ss> [-o файл]      пословное чтение: отформатировать
  ssc chandas <файл.ss>             определить стихотворный размер строк
  ssc upanishad                     диалог с гуру (REPL)

Без -o результат печатается в стандартный вывод.
У команды есть второе имя: om.
`;

                
                      
                     
                     
                 
 

function parseArgs(argv          )       {
  const args       = { file: null, out: null, flags: new Set(), rest: [] };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (args.file !== null) args.rest.push(arg);
    else if (arg === "-o") args.out = argv[++i] ?? null;
    else if (arg.startsWith("--")) args.flags.add(arg);
    else args.file = arg;
  }
  return args;
}

function emit(text        , out               )       {
  if (out === null) process.stdout.write(text);
  else writeFileSync(out, text);
}

function need(args      , command        )         {
  if (args.file === null) throw new Error(`ss ${command}: не указан файл`);
  return args.file;
}

// -o может стоять и после имени файла
function withOut(args      )       {
  const at = args.rest.indexOf("-o");
  if (at >= 0) {
    args.out = args.rest[at + 1] ?? null;
    args.rest.splice(at, 2);
  }
  for (const flag of args.rest.filter((arg) => arg.startsWith("--"))) args.flags.add(flag);
  return args;
}

export async function main(argv          )                {
  let [command, ...rest] = argv;
  if (command !== undefined && command.endsWith(".ss")) {
    rest = [command, ...rest];
    command = "run";
  }
  try {
    switch (command) {
      case "run": {
        const args = parseArgs(rest);
        await run(need(args, command), args.rest);
        break;
      }
      case "to-js": {
        const args = withOut(parseArgs(rest));
        const stripTypes = args.flags.has("--strip");
        const result = toJs(readFileSync(need(args, command), "utf8"), stripTypes ? { ext: ".js" } : {});
        if (result.closing === "gate") {
          // мандала: проверяем и стираем
          strip(result.code);
          emit(`// ${GATE}\n`, args.out);
        } else emit(stripTypes && result.typed ? strip(result.code) : result.code, args.out);
        break;
      }
      case "from-js": {
        const args = withOut(parseArgs(rest));
        const file = need(args, command);
        emit(fromJs(readFileSync(file, "utf8"), { typed: /\.[cm]?ts$/.test(file) }), args.out);
        break;
      }
      case "samhita":
      case "pada": {
        const args = withOut(parseArgs(rest));
        const text = readFileSync(need(args, command), "utf8");
        emit(command === "pada" ? pada(text) : samhita(text), args.out);
        break;
      }
      case "chandas": {
        const args = parseArgs(rest);
        process.stdout.write(chandas(readFileSync(need(args, command), "utf8")));
        break;
      }
      case "upanishad":
        upanishad();
        break;
      case undefined:
      case "help":
      case "--help":
      case "-h":
        process.stdout.write(HELP);
        break;
      default:
        throw new Error(`неизвестная команда «${command}». Справка: ss help`);
    }
  } catch (error) {
    console.error(error instanceof Error && error.name === "Error" ? `ss: ${error.message}` : formatKarma(error));
    process.exitCode = 1;
  }
}
