// निघण्टु — ведийский глоссарий. Словарь Санскрипта: слово JS ↔ слово на деванагари.
// У слова JS есть основное слово Санскрипта — оно пишется при переводе из JS.
// У некоторых есть ещё и синонимы: при переводе в JS понимаются все.
// Варианты перевода и пояснения — в docs/keywords.md.

export const KEYWORDS                     = [
  // ничто, истина, числа
  ["null", "अभाव"],
  ["undefined", "अव्यक्त"],
  ["void", "निष्काम"],
  ["true", "सत्य"],
  ["false", "मिथ्या"],
  ["NaN", "अनिर्वचनीय"],
  ["Infinity", "अनन्त"],
  // управление
  ["if", "यदि"],
  ["else", "अन्यथा"],
  ["for", "चक्र"],
  ["while", "यावत्"],
  ["do", "तावत्"],
  ["break", "विराम"],
  ["continue", "चरैवेति"],
  ["switch", "विकल्प"],
  ["case", "पक्ष"],
  ["default", "अन्यत्र"],
  ["return", "फल"],
  ["with", "सह"],
  ["debugger", "ध्यान"],
  // ошибки как обряд
  ["try", "साहस"],
  ["catch", "प्रायश्चित्त"],
  ["finally", "दक्षिणा"],
  ["throw", "शाप"],
  // функции и время
  ["function", "क्रिया"],
  ["async", "अनागत"],
  ["await", "धैर्य"],
  ["yield", "प्रसाद"],
  ["arguments", "प्रत्यय"],
  ["eval", "मन्त्र"],
  // объявления
  ["const", "नित्य"],
  ["let", "अनित्य"],
  ["var", "वृत्ति"],
  ["using", "धारणा"],
  ["new", "नव"],
  ["delete", "वैराग्य"],
  ["typeof", "अस्मिता"],
  ["in", "अन्यतम"],
  ["of", "तत्र"],
  // классы
  ["class", "वर्ण"],
  ["extends", "पुत्र"],
  ["implements", "स्वधर्म"],
  ["interface", "धर्म"],
  ["constructor", "जन्म"],
  ["this", "आत्मन्"],
  ["super", "ब्रह्मन्"],
  ["instanceof", "अवतार"],
  ["static", "स्थिर"],
  ["get", "लाभ"],
  ["set", "स्थापन"],
  ["abstract", "निर्गुण"],
  ["override", "अपवाद"],
  ["public", "प्रकट"],
  ["private", "कैवल्य"],
  ["protected", "परम्परा"],
  ["readonly", "अहिंसा"],
  ["declare", "आगम"],
  // модули
  ["import", "आवाहन"],
  ["export", "विसर्जन"],
  ["from", "मूल"],
  ["as", "नाम"],
  ["namespace", "लोक"],
];

export const TYPES                     = [
  ["any", "माया"],
  ["unknown", "अविद्या"],
  ["never", "निर्वाण"],
  ["string", "सूत्र"],
  ["number", "संख्या"],
  ["boolean", "द्वन्द्व"],
  ["bigint", "परार्ध"],
  ["object", "पदार्थ"],
  ["symbol", "चिह्न"],
  ["type", "रूप"],
  ["enum", "गण"],
  ["keyof", "कुञ्चिका"],
  ["infer", "अनुमान"],
  ["is", "अस्ति"],
  ["asserts", "प्रमाण"],
  ["satisfies", "तुष्यति"],
];

export const STDLIB                     = [
  ["Error", "दोष"],
  ["Promise", "तपस्"],
  ["resolve", "सिद्धि"],
  ["reject", "अन्तराय"],
  ["then", "ततः"],
  ["setTimeout", "निद्रा"],
  ["Math", "गणित"],
  ["Array", "माला"],
  ["Map", "कोश"],
  ["Set", "सङ्घ"],
  ["Date", "काल"],
  ["length", "मात्रा"],
  ["name", "संज्ञा"],
  ["value", "अर्थ"],
  ["message", "सन्देश"],
  ["prototype", "पूर्वज"],
  ["globalThis", "विश्व"],
  // ошибки: составные слова с «-доша»
  ["TypeError", "रूपदोष"],
  ["RangeError", "सीमादोष"],
  ["SyntaxError", "व्याकरणदोष"],
  ["ReferenceError", "संज्ञादोष"],
  // тапас и время
  ["clearTimeout", "प्रबोध"],
  ["setInterval", "जप"],
  ["clearInterval", "मौन"],
  ["now", "अथ"],
  // собрания
  ["key", "शब्द"],
  ["join", "योग"],
  ["split", "वियोग"],
  ["concat", "संयोग"],
  ["map", "परिणाम"],
  ["filter", "विवेक"],
  ["reduce", "सार"],
  ["forEach", "प्रत्येक"],
  ["find", "अन्वेषण"],
  ["sort", "क्रम"],
  ["reverse", "प्रतिप्रसव"],
  ["slice", "खण्ड"],
  ["push", "अर्पण"],
  ["pop", "हरण"],
  // строки
  ["replace", "आदेश"],
  ["test", "परीक्षा"],
  ["trim", "शौच"],
  ["toUpperCase", "महाप्राण"],
  ["toLowerCase", "अल्पप्राण"],
  // числа
  ["random", "यदृच्छा"],
  ["max", "परम"],
  ["min", "अल्प"],
  ["floor", "तल"],
  ["ceil", "शिखर"],
  ["sqrt", "वर्गमूल"],
  // мир и объекты
  ["process", "जीव"],
  ["fetch", "प्रत्याहार"],
  ["bind", "बन्ध"],
  ["call", "आह्वान"],
  ["apply", "प्रयोग"],
  ["Reflect", "स्वाध्याय"],
  ["Proxy", "प्रतिनिधि"],
  ["Worker", "ऋत्विज्"],
  ["on", "यदा"],
  ["once", "सकृत्"],
  ["emit", "उद्घोष"],
  // пранаяма — библиотека three.js: у дыхания три движения (Йога-сутры 2.50)
  ["THREE", "प्राणायाम"],
  // заглавные двойники получают приставку «маха» — великий
  ["String", "महासूत्र"],
  ["Number", "महासंख्या"],
  ["Boolean", "महाद्वन्द्व"],
  ["BigInt", "महापरार्ध"],
  ["Object", "महापदार्थ"],
  ["Symbol", "महाचिह्न"],
  ["Function", "महाक्रिया"],
];

// несколько лексем JS подряд ↔ одно слово Санскрипта; пробелы внутри фразы должны совпадать в точности
export const PHRASES                     = [
  // самадхи: поток замирает навсегда, цикл событий останавливается, процессор свободен
  ["Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0)", "समाधि"],
  ["console.log", "वद"],
  ["console.error", "विलप"],
  ["console.warn", "सावधान"],
  ["console.info", "सूचय"],
  ["Promise.all", "संयम"],
  ["JSON.parse", "पदच्छेद"],
  ["JSON.stringify", "सन्धि"],
  // яма и асана: заморозить и запечатать
  ["Object.freeze", "यम"],
  ["Object.seal", "आसन"],
  ["process.exit", "मोक्ष"],
];

// Синонимы: другие облики того же слова. У пустоты их больше всего.
export const SYNONYMS                     = [
  ["null", "शून्य"],
  ["null", "तुच्छ"],
  ["null", "व्योम"],
  ["null", "नास्ति"],
  ["null", "आकाश"],
  ["undefined", "अनिर्दिष्ट"],
  ["void", "रिक्त"],
  ["true", "सत्"],
  ["false", "असत्य"],
  ["false", "अनृत"],
  ["false", "असत्"],
  ["of", "मध्ये"],
  ["interface", "नियम"],
  ["delete", "लोप"],
  ["delete", "हान"],
  ["delete", "त्याग"],
  ["delete", "संन्यास"],
  ["delete", "अपरिग्रह"],
  ["delete", "निवृत्ति"],
  ["delete", "निरोध"],
  ["delete", "क्षय"],
  ["delete", "नाश"],
  ["delete", "विनाश"],
  ["delete", "संहार"],
  ["delete", "प्रलय"],
  ["NaN", "असंख्या"],
  ["Infinity", "खहर"],
];

export const JS_TO_SS = new Map                ();
export const SS_TO_JS = new Map                ();
export const PHRASE_TO_SS = new Map                ();
export const PHRASE_TO_JS = new Map                ();
// все слова Санскрипта, занятые словарём: транслитерация не должна с ними совпадать
export const SS_WORDS = new Set        ();

for (const [js, raw] of [...KEYWORDS, ...TYPES, ...STDLIB]) {
  const ss = raw.normalize("NFC");
  if (JS_TO_SS.has(js) || SS_WORDS.has(ss)) throw new Error(`निघण्टु: слово повторяется — ${js} / ${ss}`);
  JS_TO_SS.set(js, ss);
  SS_TO_JS.set(ss, js);
  SS_WORDS.add(ss);
}
for (const [js, raw] of PHRASES) {
  const ss = raw.normalize("NFC");
  if (PHRASE_TO_SS.has(js) || SS_WORDS.has(ss)) throw new Error(`निघण्टु: слово повторяется — ${js} / ${ss}`);
  PHRASE_TO_SS.set(js, ss);
  PHRASE_TO_JS.set(ss, js);
  SS_WORDS.add(ss);
}

for (const [js, raw] of SYNONYMS) {
  const ss = raw.normalize("NFC");
  if (!JS_TO_SS.has(js)) throw new Error(`निघण्टु: у синонима ${ss} нет основного слова для ${js}`);
  if (SS_WORDS.has(ss)) throw new Error(`निघण्टु: слово повторяется — ${js} / ${ss}`);
  SS_TO_JS.set(ss, js);
  SS_WORDS.add(ss);
}

// Все слова Санскрипта, включая синонимы, которые значат одно из данных слов JS.
export const ssWords = (jsWords          )           =>
  [...SS_TO_JS].filter(([, js]) => jsWords.includes(js)).map(([ss]) => ss);

// слова, после которых «/» начинает регулярное выражение, а не деление
const BEFORE_REGEX = [
  "return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await",
];
export const REGEX_WORDS = {
  js: new Set        (BEFORE_REGEX),
  ss: new Set        ([...BEFORE_REGEX, ...ssWords(BEFORE_REGEX)]),
};
