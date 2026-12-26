// छन्दस् — стихотворный размер. Считает слоги в строках программы и называет размер.
// Лёгкий слог (лагху) пишется «।», тяжёлый (гуру) — «ऽ».

const VIRAMA = "\u094D";
const NUKTA = "\u093C";
const LONG_VOWELS = new Set("आईऊॠएऐओऔ");
const LONG_MATRAS = new Set(["\u093E", "\u0940", "\u0942", "\u0944", "\u0947", "\u0948", "\u094B", "\u094C"]);

const inRange = (ch        , from        , to        )          => {
  const code = ch.charCodeAt(0);
  return code >= from && code <= to;
};
const isVowel = (ch        )          => inRange(ch, 0x0904, 0x0914) || inRange(ch, 0x0960, 0x0961);
const isConsonant = (ch        )          => inRange(ch, 0x0915, 0x0939) || inRange(ch, 0x0958, 0x095f);
const isMatra = (ch        )          => inRange(ch, 0x093e, 0x094c) || inRange(ch, 0x0962, 0x0963);

// Классы размеров по числу слогов в паде, от одного до двадцати шести (по Пингале).
const METERS = [
  "", "उक्ता", "अत्युक्ता", "मध्या", "प्रतिष्ठा", "सुप्रतिष्ठा", "गायत्री", "उष्णिह्", "अनुष्टुभ्", "बृहती",
  "पङ्क्ति", "त्रिष्टुभ्", "जगती", "अतिजगती", "शक्वरी", "अतिशक्वरी", "अष्टि", "अत्यष्टि", "धृति", "अतिधृति",
  "कृति", "प्रकृति", "आकृति", "विकृति", "संकृति", "अतिकृति", "उत्कृति",
];
// всё, что длиннее двадцати шести слогов, называется дандака
const DANDAKA = "दण्डक";

                       
                    
                  
                
 

// Разбирает одну строку: true — тяжёлый слог, false — лёгкий.
export function scan(line        )       {
  const text = line.normalize("NFC");
  const weights            = [];
  const heavy = () => {
    if (weights.length > 0) weights[weights.length - 1] = true;
  };
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "ॐ") weights.push(true);
    else if (isVowel(ch)) weights.push(LONG_VOWELS.has(ch));
    else if (isConsonant(ch)) {
      if (text[i + 1] === NUKTA) i++;
      const next = text[i + 1] ?? "";
      if (next === VIRAMA) {
        // согласная без гласной закрывает предыдущий слог
        heavy();
        i++;
      } else if (isMatra(next)) {
        weights.push(LONG_MATRAS.has(next));
        i++;
      } else weights.push(false);
    } else if (ch === "ं" || ch === "ः") heavy();
  }
  const syllables = weights.length;
  const meter = syllables === 0 ? "" : (METERS[syllables] ?? DANDAKA);
  return { syllables, pattern: weights.map((guru) => (guru ? "ऽ" : "।")).join(""), meter };
}

// Отчёт по всему файлу: строка за строкой и итог.
export function chandas(text        )         {
  const lines = text.replace(/\n$/, "").split("\n");
  const counts = new Map                ();
  let total = 0;
  let report = "";
  for (const line of lines) {
    const { syllables, pattern, meter } = scan(line);
    total += syllables;
    if (meter) counts.set(meter, (counts.get(meter) ?? 0) + 1);
    report += syllables === 0 ? `\t\t\t${line}\n` : `${syllables}\t${meter}\t${pattern}\t${line}\n`;
  }
  const top = [...counts].sort((a, b) => b[1] - a[1])[0];
  report += `\nСлогов: ${total}.`;
  if (top) report += ` Преобладающий размер — ${top[0]} (строк: ${top[1]}).`;
  const anushtubh = counts.get(METERS[8]) ?? 0;
  if (anushtubh > 0) report += ` Строк размером эпоса, ${METERS[8]}: ${anushtubh}.`;
  return report + "\n";
}
