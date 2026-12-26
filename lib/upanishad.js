// उपनिषद् — «сидение у ног учителя». Диалоговый режим: ученик спрашивает, гуру отвечает.

import { Recoverable, start } from "node:repl";
import { inspect } from "node:util";
import { runInThisContext } from "node:vm";
import { bodyToJs, wordToSs } from "./anuvada.js";
import { formatKarma, strip } from "./karma.js";
import { encode } from "./lipi.js";

// плохая карма, которую гуру должен объявить ученику
class Karma {
  error         ;
  constructor(error         ) {
    this.error = error;
  }
}

const unfinished = (error         )          =>
  error instanceof SyntaxError && /Unexpected end of input|Unterminated template|missing \) after argument list/.test(error.message);

function evaluate(input        , _context         , _file        , callback                                            )       {
  let js        ;
  try {
    js = bodyToJs(input);
  } catch (error) {
    callback(null, new Karma(error));
    return;
  }
  const attempt = (code        )          => runInThisContext(code, { filename: "उपनिषद्" });
  try {
    callback(null, attempt(js));
  } catch (error) {
    if (unfinished(error)) {
      callback(new Recoverable(error         ));
      return;
    }
    if (!(error instanceof SyntaxError)) {
      callback(null, new Karma(error));
      return;
    }
    // возможно, ученик заговорил с типами: срезаем их и пробуем ещё раз
    try {
      callback(null, attempt(strip(js)));
    } catch (again) {
      callback(null, new Karma(again instanceof SyntaxError ? error : again));
    }
  }
}

function show(value         )         {
  if (value === null || value === undefined || typeof value === "boolean") return wordToSs(String(value));
  if (typeof value === "number" || typeof value === "bigint") {
    const text = String(value) + (typeof value === "bigint" ? "n" : "");
    return text.replace(/[A-Za-z]{2,}/g, wordToSs).replace(/[A-Za-z0-9]+/g, encode);
  }
  return inspect(value, { colors: process.stdout.isTTY });
}

function writer(value         )         {
  if (value instanceof Karma) {
    const { error } = value;
    return error instanceof Error && error.name !== "व्याकरणदोष" ? `कर्मफल: ${error.name}: ${error.message}` : formatKarma(error);
  }
  return "गुरु: " + show(value);
}

export function upanishad()       {
  console.log("॥ उपनिषद् ॥ Сядь рядом и спрашивай. Уйти — Ctrl+D.");
  start({ prompt: "शिष्य> ", eval: evaluate, writer, ignoreUndefined: true });
}
