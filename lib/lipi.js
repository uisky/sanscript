// लिपि — «письмо». Взаимно однозначная транслитерация латинских имён в деванагари.
//
// Правило: заглавная согласная произносится с придыханием, заглавная гласная — долго.
// Согласная перед гласной несёт её матру, иначе получает вираму: log → लोग्, data → दत.

export class Dosha extends Error {
  constructor(message        ) {
    super(message);
    this.name = "व्याकरणदोष";
  }
}

const VIRAMA = "\u094D";
const NUKTA = "\u093C";
export const AVAGRAHA = "\u093D";
const DIGITS = "०१२३४५६७८९";

// гласная → [самостоятельная форма, матра]
const VOWELS = new Map                          ([
  ["a", ["अ", ""]],
  ["A", ["आ", "\u093E"]],
  ["i", ["इ", "\u093F"]],
  ["I", ["ई", "\u0940"]],
  ["u", ["उ", "\u0941"]],
  ["U", ["ऊ", "\u0942"]],
  ["e", ["ए", "\u0947"]],
  ["E", ["ऐ", "\u0948"]],
  ["o", ["ओ", "\u094B"]],
  ["O", ["औ", "\u094C"]],
]);

const CONSONANTS = new Map                ([
  ["b", "ब"], ["c", "च"], ["d", "द"], ["f", "फ" + NUKTA], ["g", "ग"], ["h", "ह"], ["j", "ज"],
  ["k", "क"], ["l", "ल"], ["m", "म"], ["n", "न"], ["p", "प"], ["q", "क" + NUKTA], ["r", "र"],
  ["s", "स"], ["t", "त"], ["v", "व"], ["w", "व" + NUKTA], ["x", "ष"], ["y", "य"], ["z", "ज" + NUKTA],
  // придыхательные и близкие по звуку
  ["B", "भ"], ["C", "छ"], ["D", "ध"], ["G", "घ"], ["J", "झ"], ["K", "ख"], ["P", "फ"], ["T", "थ"],
  ["N", "ण"], ["S", "श"], ["L", "ळ"], ["R", "ड" + NUKTA], ["Q", "ख" + NUKTA], ["Y", "य" + NUKTA],
  // остаток — на ретрофлексные и носовые
  ["F", "ट"], ["H", "ठ"], ["M", "ङ"], ["V", "ड"], ["W", "ढ"], ["X", "ञ"], ["Z", "ढ" + NUKTA],
]);

const INDEPENDENT = new Map                (); // अ → a
const MATRA = new Map                (); // ा → A
const UNIT = new Map                (); // क → k, फ़ → f
const BASES = new Set        ();
// знаки, которыми пользуется сама транслитерация: во входном JS-имени их быть не должно
const RESERVED = new Set        ([VIRAMA, NUKTA, "₹", "ॐ", ...DIGITS]);

for (const [latin, [independent, matra]] of VOWELS) {
  INDEPENDENT.set(independent, latin);
  RESERVED.add(independent);
  if (matra) {
    MATRA.set(matra, latin);
    RESERVED.add(matra);
  }
}
for (const [latin, unit] of CONSONANTS) {
  UNIT.set(unit, latin);
  BASES.add(unit[0]);
  RESERVED.add(unit[0]);
}

// латиница → деванагари
export function encode(word        )         {
  let out = "";
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const consonant = CONSONANTS.get(ch);
    if (consonant !== undefined) {
      const vowel = VOWELS.get(word[i + 1]);
      if (vowel) {
        out += consonant + vowel[1];
        i++;
      } else {
        out += consonant + VIRAMA;
      }
      continue;
    }
    const vowel = VOWELS.get(ch);
    if (vowel) out += vowel[0];
    else if (ch >= "0" && ch <= "9") out += DIGITS[Number(ch)];
    else if (ch === "$") out += "₹";
    else if (RESERVED.has(ch)) {
      throw new Dosha(`в имени «${word}» уже есть деванагари («${ch}»): варварское имя не должно притворяться священным`);
    } else out += ch;
  }
  return out;
}

// деванагари → латиница
export function decode(word        )         {
  const w = word.normalize("NFC");
  let out = "";
  let i = 0;
  while (i < w.length) {
    const ch = w[i];
    if (BASES.has(ch)) {
      let unit = ch;
      i++;
      if (w[i] === NUKTA) {
        unit += NUKTA;
        i++;
      }
      const latin = UNIT.get(unit);
      if (latin === undefined) throw new Dosha(`в слове «${word}» буква «${unit}», которой нет в алфавите Санскрипта`);
      const vowel = MATRA.get(w[i]);
      if (w[i] === VIRAMA) {
        out += latin;
        i++;
      } else if (vowel !== undefined) {
        out += latin + vowel;
        i++;
      } else {
        out += latin + "a";
      }
      continue;
    }
    const vowel = INDEPENDENT.get(ch);
    const digit = DIGITS.indexOf(ch);
    if (vowel !== undefined) out += vowel;
    else if (digit >= 0) out += String(digit);
    else if (ch === "₹") out += "$";
    else out += ch;
    i++;
  }
  return out;
}
