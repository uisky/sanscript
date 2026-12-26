// Трудные места для лексера: всё это должно пережить перевод туда и обратно.
import double, { answer as theAnswer } from "./helper.js";
import * as helper from "./helper.js";

const out = [];
const say = (...parts) => out.push(parts.join(" "));

/* блочный комментарий; с точкой с запятой
   и с // внутри */

// регулярные выражения и деление
const a = 100, b = 5, g = 2, i = 1;
say("div", a / b / g, a /b/ g, (a) / b, [a][0] / b);
let n = 7;
say("post", n++ / 2, n-- / 2, n);
say("re", /ab+c/i.test("xABBC"), /[/\]]+/.exec("a/]b")[0], "a/b/c".split(/\//).length);
say("re2", "x".replace(/x/g, "/"), typeof /re/ === "object");
const re = /=\/\*/;
say("re3", re.source);

// строки и шаблоны
say('it\'s', "q\"q", "// не комментарий", "; не конец", "ॐ не Ом");
say(`a${1 + 1}b${`c${{ k: [1, 2].map((x) => `<${x}>`).join("") }.k}d`}e`);
say(`многострочный
шаблон с \` и \${не выражением}`);
const tag = (strings, ...values) => strings.raw.join("|") + values.join(",");
say(tag`x${1}y${2}z`);

// числа
say(0xFF, 0b1010, 0o17, 1e3, 1.5e-3, .5, 5., 1_000_000, 10n, 0xFFn, 1..toString(), 2 .toFixed(1), 0.1 + 0.2);

// имена
const $el = 1, _private = 2, camelCaseName = 3, PascalCase = 4, SCREAMING_CASE = 5, x1y2 = 6;
const yadi = "yadi", karma = "karma", vada = "vada", Pala = "Pala";
say($el, _private, camelCaseName, PascalCase, SCREAMING_CASE, x1y2, yadi, karma, vada, Pala);

// ключевые слова в роли имён свойств
const obj = { default: 1, class: 2, if: 3, new: 4, typeof: 5, in: 6, of: 7, get: 8, set: 9, type: 10 };
say(obj.default + obj.class + obj.if + obj.new + obj.typeof + obj.in + obj.of + obj.get + obj.set + obj.type);
say(Object.keys(obj).join());

// классы, приватные поля, геттеры, статика
class Base {
  #secret = 1;
  static count = 0;
  constructor(name) {
    this.name = name;
    Base.count++;
  }
  get secret() {
    return this.#secret;
  }
  set secret(value) {
    this.#secret = value;
  }
  static create(name) {
    return new this(name);
  }
  toString() {
    return `${this.constructor.name}(${this.name}, ${this.#secret})`;
  }
}
class Derived extends Base {
  constructor() {
    super("derived");
    this.secret = 7;
  }
  toString() {
    return "<" + super.toString() + ">";
  }
}
const d = Derived.create();
say(String(d), d instanceof Base, Base.count, "name" in d, typeof d, void 0, null ?? "nullish", d?.missing?.deep);

// управление
outer: for (let p = 0; p < 3; p++) {
  for (const q of [0, 1, 2]) {
    if (q === 1) continue outer;
    if (p === 2) break outer;
    say("loop", p, q);
  }
}
let w = 0;
do {
  w += 2;
} while (w < 5);
switch (w) {
  case 6:
    say("six");
    break;
  default:
    say("other");
}
for (const key in { k1: 1, k2: 2 }) say("key", key);
try {
  throw new RangeError("boom");
} catch (error) {
  say(error.name, error.message, error instanceof Error);
} finally {
  say("finally");
}
var legacy = function () {
  return arguments.length;
};
say(legacy(1, 2, 3), delete obj.if, obj.if === undefined, NaN !== NaN, 1 / 0 === Infinity, true && !false);

// генераторы и асинхронность
function* gen() {
  yield 1;
  yield* [2, 3];
}
say([...gen()].join());
async function later(value) {
  return await new Promise((resolve) => setTimeout(() => resolve(value), 1));
}
const results = await Promise.all([later(1), later(2)]).then((values) => values.map(double));
say(results, theAnswer, helper.answer);
const lazy = await import("./helper.js");
say(lazy.default(21), new Map([[1, 2]]).get(1), new Set([1, 1]).size, Math.max(1, 2), [1, 2, 3].length);
await Promise.reject(new Error("rejected")).catch((e) => say(e.message));

console.log(out.join("\n"));
