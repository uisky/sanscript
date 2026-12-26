import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { bodyToJs, bodyToSs, fromJs, toJs } from "../lib/anuvada.js";
import { JS_TO_SS, PHRASES, SS_WORDS, SYNONYMS } from "../lib/nighantu.js";
import { lex } from "../lib/panini.js";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const examples = readdirSync(new URL("../examples/", import.meta.url)).filter((file) => file.endsWith(".ss"));

test("JS → Санскрипт → JS: байт в байт", () => {
  const js = read("fixtures/tricky.js");
  const ss = fromJs(js);
  assert.equal(toJs(ss).code, js);
  assert.ok(!lex(ss, "ss").some((t) => t.type === "punct" && t.text === ";"), "в Санскрипте остались точки с запятой");
});

test("TS → Санскрипт → TS: байт в байт", () => {
  const ts = read("fixtures/typed.ts");
  const ss = fromJs(ts, { typed: true });
  assert.ok(ss.startsWith("ॐ ऐं सरस्वत्यै नमः\n"));
  const result = toJs(ss);
  assert.equal(result.typed, true);
  assert.equal(result.code, ts);
});

test("Санскрипт → JS → Санскрипт: примеры не меняются", () => {
  for (const file of examples) {
    const ss = read("../examples/" + file);
    const result = toJs(ss);
    if (result.closing === "gate") continue; // мандала стирается безвозвратно
    const back = fromJs(result.code, { typed: result.typed });
    // синонимы при обратном переводе заменяются основным словом; дальше текст уже не меняется
    if (file !== "shunyata.ss") assert.equal(back, ss, file);
    assert.equal(fromJs(toJs(back).code, { typed: result.typed }), back, file);
  }
});

test("синонимы: много обликов у одного слова", () => {
  assert.equal(bodyToJs("अभाव शून्य तुच्छ व्योम आकाश नास्ति"), "null null null null null null");
  assert.equal(bodyToJs("वैराग्य हान त्याग संन्यास अपरिग्रह निवृत्ति निरोध क्षय लोप नाश विनाश संहार प्रलय"), "delete delete delete delete delete delete delete delete delete delete delete delete delete");
  assert.equal(bodyToSs("delete a.b; typeof a; b in a"), "वैराग्य अ.ब्ॐ अस्मिता अॐ ब् अन्यतम अ");
  assert.equal(bodyToJs("अव्यक्त अनिर्दिष्ट निष्काम रिक्त"), "undefined undefined void void");
  assert.equal(bodyToJs("सत्य सत् मिथ्या असत्य अनृत असत्"), "true true false false false false");
  assert.equal(bodyToJs("अ तत्र ब, अ मध्ये ब"), "a of ba, a of ba");
  assert.equal(bodyToJs("अनिर्वचनीय असंख्या अनन्त खहर"), "NaN NaN Infinity Infinity");
  assert.equal(bodyToSs("null undefined void true false NaN Infinity"), "अभाव अव्यक्त निष्काम सत्य मिथ्या अनिर्वचनीय अनन्त");
  // имя, совпавшее с синонимом, тоже помечается аваграхой
  assert.equal(bodyToSs("sat"), "सत्ऽ");
  assert.equal(bodyToJs("सत्ऽ"), "sat");
  // после синонима void «/» начинает регулярное выражение
  assert.equal(lex("रिक्त /x/", "ss").at(-1).type, "regex");
});

test("ключевые слова, фразы и числа", () => {
  assert.equal(bodyToSs("if (x) return 1; else throw new Error();"), "यदि (ष्) फल १ॐ अन्यथा शाप नव दोष()ॐ");
  assert.equal(bodyToSs("console.log(this, null, undefined);"), "वद(आत्मन्, अभाव, अव्यक्त)ॐ");
  assert.equal(bodyToSs("process.exit(0)"), "मोक्ष(०)");
  assert.equal(bodyToSs("console . log"), "चोन्सोले . लोग्");
  assert.equal(bodyToJs("समाधि ॐ"), "Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0) ;");
  assert.equal(bodyToSs("if (x) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0);"), "यदि (ष्) समाधिॐ");
  assert.equal(bodyToSs("await new Promise(f)"), "धैर्य नव तपस्(फ़्)");
  assert.equal(bodyToJs("वद(१०८) ॐ"), "console.log(108) ;");
  assert.equal(bodyToSs("0xFF + 1e-5 + 1_000.5 + 10n"), "०ष्ट्ट् + १ए-५ + १_०००.५ + १०न्");
  assert.equal(bodyToJs("०ष्ट्ट् + १ए-५ + १_०००.५ + १०न्"), "0xFF + 1e-5 + 1_000.5 + 10n");
});

test("ключевое слово в роли свойства переводится так же и возвращается", () => {
  assert.equal(bodyToSs("p.catch(f).finally(g); x.if"), "प्.प्रायश्चित्त(फ़्).दक्षिणा(ग्)ॐ ष्.यदि");
  assert.equal(bodyToJs("प्.प्रायश्चित्त(फ़्).दक्षिणा(ग्)ॐ ष्.यदि"), "p.catch(f).finally(g); x.if");
});

test("имя, совпавшее со словарным словом, помечается аваграхой", () => {
  assert.equal(bodyToSs("yadi + yoga + vada"), "यदिऽ + योगऽ + वदऽ");
  assert.equal(bodyToJs("यदिऽ + योगऽ + वदऽ"), "yadi + yoga + vada");
  // карма в словарь не вошла, поэтому имя свободно
  assert.equal(bodyToSs("karma"), "कर्म");
});

test("варварское написание ключевого слова допустимо", () => {
  assert.equal(bodyToJs("इफ़् (x) रेतुर्न् 1;"), "if (x) return 1;");
});

test("строки, шаблоны, регулярки и комментарии не переводятся", () => {
  assert.equal(bodyToSs(`f("if; 1", 'x', /if;1/g); // if 1;`), `फ़्("if; 1", 'x', /if;1/g)ॐ ॥ if 1;`);
  assert.equal(bodyToSs("`if ${x + `${1}`} 1;`"), "`if ${ष् + `${१}`} 1;`");
  assert.equal(bodyToSs("/* if; */ x"), "॰॥ if; ॥॰ ष्");
  assert.equal(bodyToJs("॰॥ यदि ॥॰ ष् ॥ यदि"), "/* यदि */ x // यदि");
});

test("пути импорта меняют расширение", () => {
  assert.equal(bodyToSs(`import a from "./a.js"; import("./b.js"); import "fs"; f("./c.js")`, ".js"),
    `आवाहन अ मूल "./a.ss"ॐ आवाहन("./b.ss")ॐ आवाहन "fs"ॐ फ़्("./c.js")`);
  assert.equal(bodyToJs(`आवाहन अ मूल "./a.ss"ॐ`, ".ts"), `import a from "./a.ts";`);
  assert.equal(bodyToJs(`आवाहन अ मूल "./a.ss"ॐ`, null), `import a from "./a.ss";`);
});

test("деление и регулярное выражение различаются", () => {
  const types = (src) => lex(src, "js").filter((t) => t.type !== "ws").map((t) => t.type).join(" ");
  assert.equal(types("a / b / c"), "word punct word punct word");
  assert.equal(types("x = /b/g"), "word punct regex");
  assert.equal(types("return /b/"), "word regex");
  assert.equal(types("f(a) / 2 / g"), "word punct word punct punct number punct word");
  assert.equal(types("i++ / 2 / j"), "word punct punct number punct word");
  assert.equal(lex("फल /b/", "ss").at(-1).type, "regex");
});

test("нигханту: слова и фразы стандартной библиотеки", () => {
  assert.equal(bodyToSs("xs.map(f).filter(g).reduce(h).join(s).split(s).length"), "ष्स्.परिणाम(फ़्).विवेक(ग्).सार(ह्).योग(स्).वियोग(स्).मात्रा");
  assert.equal(bodyToSs("new Map([[key, value]]), new Set()"), "नव कोश([[शब्द, अर्थ]]), नव सङ्घ()");
  assert.equal(bodyToSs("await Promise.all([fetch(u)]).then(f)"), "धैर्य संयम([प्रत्याहार(उ)]).ततः(फ़्)");
  assert.equal(bodyToSs("Promise.resolve(1)"), "तपस्.सिद्धि(१)");
  assert.equal(bodyToSs("JSON.stringify(JSON.parse(s))"), "सन्धि(पदच्छेद(स्))");
  assert.equal(bodyToSs("Object.freeze(a); Object.seal(b); Object.keys(c)"), "यम(अ)ॐ आसन(ब्)ॐ महापदार्थ.केय्स्(च्)");
  assert.equal(bodyToSs("console.warn(1); console.info(2)"), "सावधान(१)ॐ सूचय(२)");
  // фраза длиннее слова: process.exit — мокша, а сам process — джива
  assert.equal(bodyToSs("process.argv; process.exit(1)"), "जीव.अर्ग्व्ॐ मोक्ष(१)");
  assert.equal(bodyToJs("जीव.यदा(क, ख) ॐ मोक्ष(०) ॐ"), "process.on(ka, Ka) ; process.exit(0) ;");
  assert.equal(bodyToSs("setInterval(f, 1); clearInterval(t); clearTimeout(t); Date.now()"), "जप(फ़्, १)ॐ मौन(त्)ॐ प्रबोध(त्)ॐ काल.अथ()");
  assert.equal(bodyToSs("s.trim().toUpperCase().toLowerCase().replace(a, b)"), "स्.शौच().महाप्राण().अल्पप्राण().आदेश(अ, ब्)");
  assert.equal(bodyToSs("Math.max(Math.floor(x), Math.ceil(x), Math.sqrt(x), Math.random())"), "गणित.परम(गणित.तल(ष्), गणित.शिखर(ष्), गणित.वर्गमूल(ष्), गणित.यदृच्छा())");
  assert.equal(bodyToSs("throw new TypeError(); RangeError; SyntaxError; ReferenceError"), "शाप नव रूपदोष()ॐ सीमादोषॐ व्याकरणदोषॐ संज्ञादोष");
  assert.equal(bodyToSs("f.bind(a).call(b); f.apply(c); new Proxy(a, Reflect); new Worker(u)"), "फ़्.बन्ध(अ).आह्वान(ब्)ॐ फ़्.प्रयोग(च्)ॐ नव प्रतिनिधि(अ, स्वाध्याय)ॐ नव ऋत्विज्(उ)");
  // пранаяма — это three.js
  assert.equal(bodyToSs('import * as THREE from "three"; new THREE.Scene()'), 'आवाहन * नाम प्राणायाम मूल "three"ॐ नव प्राणायाम.श्चेने()');
  // у interface два имени: дхарма и нияма
  assert.equal(bodyToJs("धर्म अ {} नियम ब {}"), "interface a {} interface ba {}");
  assert.equal(bodyToSs("interface a {}"), "धर्म अ {}");
});

test("мантры", () => {
  assert.throws(() => toJs("वद(१) ॐ\nॐ शान्तिः शान्तिः शान्तिः\n"), /без благословения/);
  assert.throws(() => toJs("ॐ गं गणपतये नमः\nवद(१) ॐ\n"), /не обрела покоя/);
  assert.equal(toJs("ॐ गं गणपतये नमः\nॐ शान्तिः शान्तिः शान्तिः\n").code, "");
  assert.equal(toJs("ॐ नमः शिवाय\nx ॐ\nॐ शान्तिः शान्तिः शान्तिः\n").code, '"use strict";\nx ;\n');
  assert.equal(fromJs('"use strict";\nx;\n'), "ॐ नमः शिवाय\nष्ॐ\nॐ शान्तिः शान्तिः शान्तिः\n");
  assert.equal(fromJs("x"), "ॐ गं गणपतये नमः\nष्\nॐ शान्तिः शान्तिः शान्तिः\n");
  const gate = toJs("ॐ गं गणपतये नमः\nx ॐ\nगते गते पारगते पारसंगते बोधि स्वाहा\n");
  assert.equal(gate.closing, "gate");
});

test("при запуске каждая строка мантры — одна строка JS", () => {
  for (const file of examples) {
    const ss = read("../examples/" + file);
    const { code } = toJs(ss, { preserveLines: true, ext: null });
    assert.equal(code.split("\n").length, ss.split("\n").length, file);
  }
});

test("словарь взаимно однозначен и состоит из деванагари", () => {
  assert.equal(JS_TO_SS.size + PHRASES.length + SYNONYMS.length, SS_WORDS.size);
  for (const word of SS_WORDS) {
    const tokens = lex(word, "ss");
    assert.equal(tokens.length, 1, word);
    assert.equal(tokens[0].type, "word", word);
    assert.match(word, /^[\u0900-\u097F]+$/, word);
  }
});
