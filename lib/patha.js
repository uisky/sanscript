// पाठ — способы рецитации. Веды читают слитно (самхита-патха) и пословно (пада-патха).
// Здесь самхита — минификатор, пада — форматтер. Оба работают с лексемами, без дерева.

import { CLOSINGS, parseSs } from "./mantra.js";
                                          
import { ssWords } from "./nighantu.js";
import { lex } from "./panini.js";
                                         

const header = (mantras          )         => mantras.map((mantra) => mantra.text + "\n").join("");

const wordish = (token       )          => token.type === "word" || token.type === "number";

// Может ли лексема завершать инструкцию без ॐ. После такой перевод строки сохраняем.
function endsStatement(token       )          {
  if (token.type === "punct") return [")", "]", "++", "--"].includes(token.text);
  if (token.type === "template") return token.text.endsWith("`");
  return true;
}

function separator(prev       , next       , newline         )         {
  if (newline && endsStatement(prev)) return "\n";
  if (wordish(prev) && wordish(next)) return " ";
  if (prev.type === "regex" && wordish(next)) return " ";
  const a = prev.text[prev.text.length - 1];
  const b = next.text[0];
  if ((a === "+" || a === "-") && a === b) return " ";
  if (a === "/" && (b === "/" || b === "*")) return " ";
  if (prev.type === "number" && b === ".") return " ";
  return "";
}

// Самхита: слитное чтение. Комментарии и лишние пробелы исчезают.
// Рассчитана на дхармический код, где каждая инструкция кончается на ॐ.
export function samhita(ss        )         {
  const { mantras, body, closing } = parseSs(ss);
  let out = "";
  let prev               = null;
  let newline = false;
  for (const token of lex(body, "ss")) {
    if (token.type === "comment") continue;
    if (token.type === "ws") {
      if (token.text.includes("\n")) newline = true;
      continue;
    }
    if (prev) out += separator(prev, token, newline);
    out += token.text;
    prev = token;
    newline = false;
  }
  if (out !== "") out += "\n";
  return header(mantras) + out + CLOSINGS[closing] + "\n";
}

                
               
                                                      
                                                                     
 

const OPEN = "({[";
const CLOSE = ")}]";
// слова, которые продолжают инструкцию после закрывающей скобки блока: else, catch, finally
const AFTER_BLOCK = ["else", "catch", "finally"];
const CONTINUES = new Set        ([...AFTER_BLOCK, ...ssWords(AFTER_BLOCK)]);
const isPunct = (token       , chars        )          => token.type === "punct" && chars.includes(token.text);

// Пада: пословное чтение. Каждая инструкция на своей строке, отступы по глубине скобок.
export function pada(ss        )         {
  const { mantras, body, closing } = parseSs(ss);
  const items         = [];
  let gap = "";
  for (const token of lex(body, "ss")) {
    if (token.type === "ws") {
      gap += token.text;
      continue;
    }
    const newlines = gap.split("\n").length - 1;
    items.push({ token, newlines, space: newlines > 0 ? "" : gap });
    gap = "";
  }
  const trailingBlank = gap.split("\n").length - 1 > 1;

  // фигурные скобки, внутри которых есть ॐ или вложенный блок, — блоки:
  // их содержимое выносится на отдельные строки
  const blocks = new Set        ();
  const stack                                   = [];
  items.forEach((item, index) => {
    if (isPunct(item.token, OPEN)) stack.push({ index, om: false });
    else if (isPunct(item.token, CLOSE)) {
      const open = stack.pop();
      if (open && open.om && items[open.index].token.text === "{") {
        blocks.add(open.index);
        blocks.add(index);
        if (stack.length > 0) stack[stack.length - 1].om = true;
      }
    } else if (isPunct(item.token, "ॐ") && stack.length > 0) stack[stack.length - 1].om = true;
  });

  let out = "";
  // открытые скобки; у каждой — отступ строки, на которой она открыта
  const opened                                     = [];
  let indent = 0;
  let breakAfter = false;
  let afterBlock = false;
  items.forEach((item, index) => {
    const { token } = item;
    const closed = isPunct(token, CLOSE) ? opened.pop() : undefined;
    if (index === 0) {
      if (item.newlines > 0) out += "\n";
    } else {
      const trailingComment = token.type === "comment" && !token.block && item.newlines === 0;
      // после блока новая инструкция начинается с новой строки, а अन्यथा и ему подобные остаются на той же
      const newStatement = afterBlock && token.type === "word" && !CONTINUES.has(token.text.normalize("NFC"));
      const brk =
        item.newlines > 0 || (breakAfter && !trailingComment) || (closed !== undefined && blocks.has(index)) || newStatement;
      if (brk) {
        if (closed) indent = closed.indent;
        else indent = opened.length > 0 ? opened[opened.length - 1].indent + 1 : 0;
        // строка, начатая с точки, продолжает предыдущую
        const chained = isPunct(token, ".") ? 1 : 0;
        out += "\n" + (item.newlines > 1 ? "\n" : "") + "  ".repeat(indent + chained);
      } else if (trailingComment && item.space === "") out += " ";
      else out += item.space;
    }
    out += token.text;
    const inParens = opened.length > 0 && opened[opened.length - 1].char === "(";
    breakAfter =
      (isPunct(token, "ॐ") && !inParens) ||
      (isPunct(token, "{") && blocks.has(index)) ||
      (token.type === "comment" && !token.block);
    afterBlock = isPunct(token, "}") && blocks.has(index);
    if (isPunct(token, OPEN)) opened.push({ char: token.text, indent });
  });
  if (out !== "") out += "\n";
  if (trailingBlank) out += "\n";
  return header(mantras) + out + CLOSINGS[closing] + "\n";
}
