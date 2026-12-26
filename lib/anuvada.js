// अनुवाद — перевод. Транслятор Санскрипт ↔ JavaScript/TypeScript на уровне лексем.

import { AVAGRAHA, Dosha, decode, encode } from "./lipi.js";
import { GANESHA, SARASWATI, SHANTI, CLOSINGS, parseJs, parseSs } from "./mantra.js";
                                                   
import { JS_TO_SS, PHRASE_TO_JS, PHRASE_TO_SS, SS_TO_JS, SS_WORDS } from "./nighantu.js";
import { lex } from "./panini.js";
                                         

// ——— фразы ———

// Фраза — несколько лексем JS подряд, которым соответствует одно слово Санскрипта:
// console.log ↔ वद. Фразы ищутся по первой лексеме, длинные раньше коротких.
                  
                  
             
 

const PHRASES_BY_FIRST = new Map                  ();
for (const [js, ss] of PHRASE_TO_SS) {
  const texts = lex(js, "js").map((token) => token.text);
  const phrases = PHRASES_BY_FIRST.get(texts[0]) ?? [];
  phrases.push({ texts, ss });
  phrases.sort((a, b) => b.texts.length - a.texts.length);
  PHRASES_BY_FIRST.set(texts[0], phrases);
}

function phraseAt(tokens         , at        )                     {
  const phrases = PHRASES_BY_FIRST.get(tokens[at].text);
  if (!phrases) return undefined;
  return phrases.find((phrase) => phrase.texts.every((text, k) => at + k < tokens.length && tokens[at + k].text === text));
}

// ——— слова и числа ———

export function wordToSs(word        )         {
  const known = JS_TO_SS.get(word);
  if (known !== undefined) return known;
  if (word.endsWith(AVAGRAHA)) throw new Dosha(`имя «${word}» кончается аваграхой, а она занята под служебную пометку`);
  const lipi = encode(word);
  // транслитерация совпала со словарным словом: помечаем аваграхой
  return SS_WORDS.has(lipi) ? lipi + AVAGRAHA : lipi;
}

export function wordToJs(word        )         {
  const w = word.normalize("NFC");
  if (w.endsWith(AVAGRAHA)) return decode(w.slice(0, -1));
  return PHRASE_TO_JS.get(w) ?? SS_TO_JS.get(w) ?? decode(w);
}

const numberToSs = (text        )         => text.replace(/[A-Za-z0-9_]+/g, encode);
const numberToJs = (text        )         => text.replace(/[^.+-]+/g, decode);

// ——— пути импорта ———

// Строка — путь модуля, если стоит после from / import или внутри import(…).
function isSpecifier(last               , beforeLast               )          {
  return last === "from" || last === "import" || (last === "(" && beforeLast === "import");
}

function swapExt(text        , from               , to               )         {
  if (from === null || to === null) return text;
  const path = text.slice(1, -1);
  if (!path.startsWith("./") && !path.startsWith("../")) return text;
  if (!path.endsWith(from)) return text;
  return text[0] + path.slice(0, -from.length) + to + text[text.length - 1];
}

// ——— тело программы ———

// ext — расширение JS-стороны в относительных путях импорта (".js", ".ts"); null — пути не трогать.
export function bodyToSs(js        , ext                = null)         {
  const tokens = lex(js, "js");
  let out = "";
  let last                = null;
  let beforeLast                = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    let text = t.text;
    if (t.type === "word") {
      const phrase = phraseAt(tokens, i);
      if (phrase !== undefined) {
        out += phrase.ss;
        i += phrase.texts.length - 1;
        beforeLast = last;
        last = phrase.ss;
        continue;
      }
      text = wordToSs(t.text);
    } else if (t.type === "number") {
      text = numberToSs(t.text);
    } else if (t.type === "punct") {
      if (t.text === ";") text = "ॐ";
    } else if (t.type === "comment") {
      const body = t.body          ;
      if (t.block && body.includes("॥॰")) throw new Dosha("в блочном комментарии встретилось «॥॰» — в Санскрипте оно закрывает комментарий");
      text = t.block ? "॰॥" + body + "॥॰" : "॥" + body;
    } else if (t.type === "string" && isSpecifier(last, beforeLast)) {
      text = swapExt(t.text, ext, ".ss");
    }
    out += text;
    if (t.type !== "ws" && t.type !== "comment") {
      beforeLast = last;
      last = t.text;
    }
  }
  return out;
}

export function bodyToJs(ss        , ext                = null)         {
  const tokens          = lex(ss, "ss");
  let out = "";
  let last                = null;
  let beforeLast                = null;
  for (const t of tokens) {
    let text = t.text;
    if (t.type === "word") {
      text = wordToJs(t.text);
    } else if (t.type === "number") {
      text = numberToJs(t.text);
    } else if (t.type === "punct") {
      if (t.text === "ॐ") text = ";";
    } else if (t.type === "comment") {
      const body = t.body          ;
      if (t.block && body.includes("*/")) throw new Dosha("в блочном комментарии встретилось «*/» — в JavaScript оно закрывает комментарий");
      text = t.block ? "/*" + body + "*/" : "//" + body;
    } else if (t.type === "string" && isSpecifier(last, beforeLast)) {
      text = swapExt(t.text, ".ss", ext);
    }
    out += text;
    if (t.type !== "ws" && t.type !== "comment") {
      beforeLast = last;
      last = text;
    }
  }
  return out;
}

// ——— файл целиком ———

                              
                                                                                                
                          
                                                                              
                                                         
                      
 

                             
               
                                                        
                                                      
                   
 

export function toJs(ss        , options              = {})             {
  const { mantras, body, closing } = parseSs(ss);
  const typed = mantras.includes(SARASWATI);
  const ext = options.ext === undefined ? (typed ? ".ts" : ".js") : options.ext;
  let code = "";
  for (const mantra of mantras) {
    if (mantra.js !== null) code += mantra.js + "\n";
    else if (options.preserveLines) code += "// " + mantra.text + "\n";
  }
  code += bodyToJs(body, ext);
  if (options.preserveLines) code += "// " + CLOSINGS[closing] + "\n";
  return { code, mantras: mantras.map((mantra) => mantra.id), typed, closing };
}

                                
                                                                      
                                                                            
 

export function fromJs(js        , options                = {})         {
  const typed = options.typed ?? false;
  const ext = options.ext === undefined ? (typed ? ".ts" : ".js") : options.ext;
  const parsed = parseJs(js);
  const mantras           = typed ? [SARASWATI, ...parsed.mantras] : parsed.mantras;
  if (mantras.length === 0) mantras.push(GANESHA);
  let ss = "";
  for (const mantra of mantras) ss += mantra.text + "\n";
  ss += bodyToSs(parsed.body, ext);
  if (parsed.body !== "" && !parsed.body.endsWith("\n")) ss += "\n";
  return ss + SHANTI + "\n";
}
