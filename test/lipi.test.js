import assert from "node:assert/strict";
import { test } from "node:test";
import { decode, encode } from "../lib/lipi.js";

test("известные слова", () => {
  assert.equal(encode("log"), "लोग्");
  assert.equal(encode("data"), "दत");
  assert.equal(encode("console"), "चोन्सोले");
  assert.equal(encode("getElementById"), "गेतैलेमेन्त्भ्यीद्");
  assert.equal(encode("JSON"), "झ्शौण्");
  assert.equal(encode("$x_1"), "₹ष्_१");
});

test("любое латинское имя переживает перевод туда и обратно", () => {
  const alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_$";
  let seed = 108;
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let n = 0; n < 5000; n++) {
    let word = "";
    const length = 1 + Math.floor(random() * 12);
    for (let i = 0; i < length; i++) word += alphabet[Math.floor(random() * alphabet.length)];
    const lipi = encode(word);
    assert.equal(decode(lipi), word, `${word} → ${lipi}`);
    assert.equal(lipi.normalize("NFC"), lipi, `${word}: транслитерация не в форме NFC`);
    assert.doesNotMatch(lipi, /[A-Za-z0-9$]/, `${word}: в транслитерации осталась латиница`);
  }
});

test("исконные санскритские слова становятся именами JS и возвращаются", () => {
  for (const word of ["हेमचन्द्र", "संख्या", "सोऽहम्", "कृष्णः", "धर्मक्षेत्रे", "ऋषि", "मात्रा", "दुःख"]) {
    const latin = decode(word);
    assert.doesNotThrow(() => new Function(`var ${latin} = 1`), `${word} → ${latin}`);
    assert.equal(encode(latin), word.normalize("NFC"));
  }
  assert.equal(decode("हेमचन्द्र"), "hemacandra");
  assert.equal(decode("कर्म"), "karma");
});

test("составные и раздельные знаки нукты читаются одинаково", () => {
  assert.equal(decode("\u095E\u094D"), "f"); // फ़् одним знаком
  assert.equal(decode("\u092B\u093C\u094D"), "f"); // फ + нукта
});

test("деванагари в имени JS — ошибка", () => {
  assert.throws(() => encode("कर्म"), { name: "व्याकरणदोष" });
  assert.throws(() => encode("x१"), { name: "व्याकरणदोष" });
});

test("буква вне алфавита — ошибка", () => {
  assert.throws(() => decode("ग\u093C"), { name: "व्याकरणदोष" });
});
