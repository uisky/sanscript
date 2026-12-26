// मन्त्र — открывающие мантры (мангалачарана) и закрывающая.
// Каждая открывающая мантра включает режим; в JS ей соответствует одна строка либо ничего.

import { Dosha } from "./lipi.js";

                         
             
               
                                                                                  
 

export const GANESHA         = { id: "ganesha", text: "ॐ गं गणपतये नमः", js: null };
export const SARASWATI         = { id: "saraswati", text: "ॐ ऐं सरस्वत्यै नमः", js: null };
export const SHIVA         = { id: "shiva", text: "ॐ नमः शिवाय", js: '"use strict";' };
export const MRITYUNJAYA         = {
  id: "mrityunjaya",
  text: "ॐ त्र्यम्बकं यजामहे",
  js: 'for (const mrityu of ["uncaughtException", "unhandledRejection"]) process.on(mrityu, (dosha) => console.error("मृत्युञ्जय:", dosha));',
};
export const JAPA         = { id: "japa", text: "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे", js: "// @japa 108" };

export const MANTRAS           = [GANESHA, SARASWATI, SHIVA, MRITYUNJAYA, JAPA];

                                        
// обычное завершение: мир, мир, мир
export const SHANTI = "ॐ शान्तिः शान्तिः शान्तिः";
// мандала: программу проверяют и стирают, не исполнив. «Ушедшее, ушедшее, ушедшее за пределы…»
export const GATE = "गते गते पारगते पारसंगते बोधि स्वाहा";
export const CLOSINGS                          = { shanti: SHANTI, gate: GATE };

const nfc = (text        )         => text.trim().normalize("NFC");
const BY_TEXT = new Map                (MANTRAS.map((mantra) => [nfc(mantra.text), mantra]));
const BY_JS = new Map                ();
for (const mantra of MANTRAS) if (mantra.js !== null) BY_JS.set(mantra.js, mantra);

                         
                    
               
                   
 

// Разбирает файл Санскрипта на мангалачарану, тело и закрывающую мантру.
export function parseSs(text        )         {
  const mantras           = [];
  let pos = 0;
  while (pos < text.length) {
    let end = text.indexOf("\n", pos);
    if (end < 0) end = text.length;
    const mantra = BY_TEXT.get(nfc(text.slice(pos, end)));
    if (!mantra) break;
    mantras.push(mantra);
    pos = Math.min(end + 1, text.length);
  }
  if (mantras.length === 0) {
    throw new Dosha(`без благословения начинать нельзя: первой строкой должна идти мантра, например «${GANESHA.text}»`);
  }

  const rest = text.slice(pos).trimEnd();
  const lastLine = rest.lastIndexOf("\n") + 1;
  const last = nfc(rest.slice(lastLine));
  let closing         ;
  if (last === nfc(SHANTI)) closing = "shanti";
  else if (last === nfc(GATE)) closing = "gate";
  else throw new Dosha(`программа не обрела покоя: последней строкой должна идти мантра «${SHANTI}»`);

  return { mantras, body: rest.slice(0, lastLine), closing };
}

// Находит в начале JS-файла строки, соответствующие мантрам.
export function parseJs(text        )                                      {
  const mantras           = [];
  let pos = 0;
  while (pos < text.length) {
    let end = text.indexOf("\n", pos);
    if (end < 0) end = text.length;
    const mantra = BY_JS.get(text.slice(pos, end).trim());
    if (!mantra) break;
    mantras.push(mantra);
    pos = Math.min(end + 1, text.length);
  }
  return { mantras, body: text.slice(pos) };
}
