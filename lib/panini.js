// पाणिनि — автор первой формальной грамматики. Здесь он режет текст на лексемы.
// Один лексер на два диалекта: "js" (JavaScript и TypeScript) и "ss" (Санскрипт).

import { Dosha } from "./lipi.js";
import { REGEX_WORDS } from "./nighantu.js";

                                  
                                                                                                                 

                        
                  
               
                                                                           
                  
                
 

const WS = /\s+/y;
const JS_WORD = /[\p{ID_Start}$_][\p{ID_Continue}$\u200C\u200D]*/uy;
const SS_WORD = /(?!ॐ)[\p{L}\p{M}_$₹](?:(?!ॐ)[\p{L}\p{M}\p{Nd}_$₹])*/uy;
const JS_NUMBER = /0[xX][\da-fA-F_]+n?|0[bB][01_]+n?|0[oO][0-7_]+n?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?n?/y;
const SS_NUMBER = /\p{Nd}(?:(?!ॐ)[\p{L}\p{M}\p{Nd}_]|\.(?=\p{Nd}))*/uy;
const DIGIT = /\p{Nd}/u;
const FLAG = /[a-z]/;

export function lex(src        , dialect         )          {
  const ss = dialect === "ss";
  const regexWords = REGEX_WORDS[dialect];
  const tokens          = [];
  const tpl           = []; // глубина фигурных скобок внутри каждого открытого ${…}
  let prev               = null; // последняя значимая лексема
  let i = 0;

  const push = (token       ) => {
    tokens.push(token);
    if (token.type !== "ws" && token.type !== "comment") prev = token;
  };

  const match = (re        )                => {
    re.lastIndex = i;
    const m = re.exec(src);
    return m ? m[0] : null;
  };

  const lineComment = (open        ) => {
    let end = src.indexOf("\n", i);
    if (end < 0) end = src.length;
    push({ type: "comment", text: src.slice(i, end), block: false, body: src.slice(i + open.length, end) });
    i = end;
  };

  const blockComment = (open        , close        ) => {
    const end = src.indexOf(close, i + open.length);
    if (end < 0) throw new Dosha(`комментарий «${open}» открыт и не закрыт`);
    push({ type: "comment", text: src.slice(i, end + close.length), block: true, body: src.slice(i + open.length, end) });
    i = end + close.length;
  };

  // кусок шаблонной строки: от ` или } до ` или ${
  const template = () => {
    let j = i + 1;
    while (j < src.length) {
      const ch = src[j];
      if (ch === "\\") j += 2;
      else if (ch === "`") {
        j++;
        break;
      } else if (ch === "$" && src[j + 1] === "{") {
        j += 2;
        tpl.push(0);
        break;
      } else j++;
    }
    push({ type: "template", text: src.slice(i, j) });
    i = j;
  };

  const regexAllowed = ()          => {
    const p = prev                ;
    if (!p) return true;
    if (p.type === "word") return regexWords.has(p.text.normalize("NFC"));
    if (p.type === "template") return p.text.endsWith("${");
    if (p.type === "punct") return ![")", "]", "}", "++", "--"].includes(p.text);
    return false;
  };

  // конец регулярного выражения, начатого в позиции i, или -1, если это не оно
  const regexEnd = ()         => {
    let j = i + 1;
    let inClass = false;
    for (; j < src.length; j++) {
      const ch = src[j];
      if (ch === "\n") return -1;
      if (ch === "\\") j++;
      else if (ch === "[") inClass = true;
      else if (ch === "]") inClass = false;
      else if (ch === "/" && !inClass) break;
    }
    if (j >= src.length) return -1;
    j++;
    while (j < src.length && FLAG.test(src[j])) j++;
    return j;
  };

  if (src.startsWith("#!")) {
    let end = src.indexOf("\n");
    if (end < 0) end = src.length;
    push({ type: "raw", text: src.slice(0, end) });
    i = end;
  }

  while (i < src.length) {
    const c = src[i];

    const ws = match(WS);
    if (ws !== null) {
      push({ type: "ws", text: ws });
      i += ws.length;
      continue;
    }

    if (src.startsWith("//", i)) {
      lineComment("//");
      continue;
    }
    if (src.startsWith("/*", i)) {
      blockComment("/*", "*/");
      continue;
    }
    if (ss && src.startsWith("॰॥", i)) {
      blockComment("॰॥", "॥॰");
      continue;
    }
    if (ss && c === "॥") {
      lineComment("॥");
      continue;
    }

    if (c === '"' || c === "'") {
      let j = i + 1;
      while (j < src.length && src[j] !== c && src[j] !== "\n") {
        if (src[j] === "\\") j++;
        j++;
      }
      if (src[j] === c) j++;
      j = Math.min(j, src.length);
      push({ type: "string", text: src.slice(i, j) });
      i = j;
      continue;
    }

    if (c === "`") {
      template();
      continue;
    }
    if (c === "}" && tpl.length > 0 && tpl[tpl.length - 1] === 0) {
      tpl.pop();
      template();
      continue;
    }

    if (DIGIT.test(c) || (c === "." && DIGIT.test(src[i + 1] ?? ""))) {
      const number = match(ss ? SS_NUMBER : JS_NUMBER) ?? (ss ? match(JS_NUMBER) : null);
      if (number) {
        push({ type: "number", text: number });
        i += number.length;
        continue;
      }
    }

    const word = match(ss ? SS_WORD : JS_WORD);
    if (word !== null) {
      push({ type: "word", text: word });
      i += word.length;
      continue;
    }

    if (c === "/" && regexAllowed()) {
      const end = regexEnd();
      if (end > 0) {
        push({ type: "regex", text: src.slice(i, end) });
        i = end;
        continue;
      }
    }

    if (tpl.length > 0) {
      if (c === "{") tpl[tpl.length - 1]++;
      else if (c === "}") tpl[tpl.length - 1]--;
    }

    if (src.startsWith("++", i) || src.startsWith("--", i)) {
      push({ type: "punct", text: src.slice(i, i + 2) });
      i += 2;
      continue;
    }

    const char = String.fromCodePoint(src.codePointAt(i)          );
    push({ type: "punct", text: char });
    i += char.length;
  }

  return tokens;
}
