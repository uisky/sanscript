import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { fromJs } from "../lib/anuvada.js";
import { chandas, scan } from "../lib/chandas.js";
import { pada, samhita } from "../lib/patha.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const bin = join(root, "bin/ssc.js");
const ss = (args, options = {}) => spawnSync(process.execPath, [bin, ...args], { encoding: "utf8", ...options });
const node = (file) => spawnSync(process.execPath, ["--no-warnings", file], { encoding: "utf8" });
const example = (name) => join(root, "examples", name + ".ss");
const fixture = (name) => join(root, "test/fixtures", name);
const temp = () => mkdtempSync(join(tmpdir(), "sanscript-"));

const EXPECTED = {
  namaste: "नमस्ते, विश्व!\n",
  "surya-namaskara":
    "ॐ मित्राय नमः\nॐ रवये नमः\nॐ सूर्याय नमः\nॐ भानवे नमः\nॐ खगाय नमः\nॐ पूष्णे नमः\nॐ हिरण्यगर्भाय नमः\nॐ मरीचये नमः\nॐ आदित्याय नमः\nॐ सवित्रे नमः\nॐ अर्काय नमः\nॐ भास्कराय नमः\n",
  ashtanga:
    'यम → नियम → आसन → प्राणायाम → प्रत्याहार → धारणा → ध्यान → समाधि\n2\n34\nआसनं स्थिरम्\n{"readonly":true,"true":true}\nfalse\n',
  fizzbuzz: "1\n2\nहरे\n4\nकृष्ण\nहरे\n7\n8\nहरे\nकृष्ण\n11\nहरे\n13\n14\nहरे कृष्ण\n",
  hemachandra:
    "१ मात्रा: १\n२ मात्रा: २\n३ मात्रा: ३\n४ मात्रा: ५\n५ मात्रा: ८\n६ मात्रा: १३\n७ मात्रा: २१\n८ मात्रा: ३४\n९ मात्रा: ५५\n१० मात्रा: ८९\n",
  varna: "ॐ कृष्ण नमः — हरे कृष्ण\nॐ इन्द्र नमः\nअस्मिता कृष्ण: object\nकृष्ण अवतार विष्णु: सत्य\nइन्द्र अवतार विष्णु: मिथ्या\n",
  tapas: "विश्वामित्र: वर प्राप्त\nअन्तराय — त्रिशङ्कु: तपोभङ्ग\nदक्षिणा दत्ता\n",
  maya: "देवदत्त: स्वर्ग\nयज्ञदत्त: नरक\nशुकदेव: मोक्ष\nसंसार समाप्त\n",
  mrityunjaya: "अमृतम्\n",
  japa: "मणि 27\nमणि 54\nमणि 81\nमणि 108\n",
  shunyata:
    "अभाव — तदेव\nशून्य — तदेव\nतुच्छ — तदेव\nव्योम — तदेव\nआकाश — तदेव\nनास्ति — तदेव\nअस्मिता अभाव: object\nखहर: सत्\n",
  svadharma: "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन\n",
  samadhi: "चित्तवृत्तिनिरोधः\n",
  mandala: "शून्यता: мандала завершена и стёрта — программа проверена, но не исполнена.\n",
};

test("команда зовётся ssc и om, а не ss: имя ss в Linux занято", () => {
  const { bin: names } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.deepEqual(Object.keys(names).sort(), ["om", "sanscript", "ssc"]);
  for (const file of Object.values(names)) assert.equal(join(root, file), bin);
});

// примеры для браузера: в Node не исполняются, проверяется только перевод
const BROWSER = ["urdhva-padmasana"];

test("у каждого примера есть эталон", () => {
  const names = readdirSync(join(root, "examples")).filter((file) => file.endsWith(".ss")).map((file) => file.slice(0, -3));
  assert.deepEqual(names.sort(), [...Object.keys(EXPECTED), ...BROWSER].sort());
});

for (const name of BROWSER) {
  test(`пример для браузера ${name}: перевод — верный JavaScript`, () => {
    const file = join(temp(), name + ".mjs");
    assert.equal(ss(["to-js", example(name), "-o", file]).status, 0);
    const js = readFileSync(file, "utf8");
    assert.match(js, /import \* as THREE from "three"/);
    assert.match(js, /new THREE\.WebGLRenderer\(/);
    const check = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    assert.equal(check.stderr, "");
    assert.equal(check.status, 0);
  });
}

for (const [name, expected] of Object.entries(EXPECTED)) {
  test(`пример ${name}`, () => {
    // из самадхи программа сама не выходит: ждём и прерываем
    const result = ss(["run", example(name)], name === "samadhi" ? { timeout: 1500 } : {});
    assert.equal(result.stdout, expected);
    if (name === "samadhi") assert.equal(result.signal, "SIGTERM");
    else assert.equal(result.status, 0);
    if (name === "mrityunjaya") assert.match(result.stderr, /^मृत्युञ्जय: Error: मृत्यु/);
    else assert.equal(result.stderr, "");
  });
}

test("JS, переведённый на Санскрипт, исполняется так же", () => {
  const dir = temp();
  for (const name of ["tricky", "helper"]) {
    writeFileSync(join(dir, name + ".ss"), fromJs(readFileSync(fixture(name + ".js"), "utf8")));
  }
  const expected = node(fixture("tricky.js"));
  const actual = ss(["run", join(dir, "tricky.ss")]);
  assert.equal(actual.stderr, "");
  assert.equal(actual.stdout, expected.stdout);
  assert.ok(expected.stdout.length > 500);
});

test("TS, переведённый на Санскрипт, исполняется так же", () => {
  const dir = temp();
  for (const name of ["typed", "types"]) {
    writeFileSync(join(dir, name + ".ss"), fromJs(readFileSync(fixture(name + ".ts"), "utf8"), { typed: true }));
  }
  const expected = node(fixture("typed.ts"));
  const actual = ss(["run", join(dir, "typed.ss")]);
  assert.equal(actual.stderr, "");
  assert.equal(actual.stdout, expected.stdout);
});

test("плохая карма: код выхода 1 и номер строки из .ss", () => {
  const dir = temp();
  const file = join(dir, "papa.ss");
  writeFileSync(file, 'ॐ गं गणपतये नमः\n\n\nशाप नव दोष("पाप") ॐ\nॐ शान्तिः शान्तिः शान्तिः\n');
  const result = ss(["run", file]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /^कर्मफल: Error: पाप\n    at .*papa\.ss:4:\d+\n$/);
});

test("сансара: переполнение стека", () => {
  const dir = temp();
  const file = join(dir, "samsara.ss");
  writeFileSync(file, "ॐ गं गणपतये नमः\nक्रिया च() { फल च() ॐ }\nच() ॐ\nॐ शान्तिः शान्तिः शान्तिः\n");
  const result = ss(["run", file]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /^संसार: /);
});

test("без мантры программа не запускается", () => {
  const dir = temp();
  const file = join(dir, "x.ss");
  writeFileSync(file, "वद(१) ॐ\n");
  const result = ss(["run", file]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /^व्याकरणदोष: без благословения/);
});

test("мандала: to-js оставляет только мантру, синтаксис проверяется", () => {
  assert.equal(ss(["to-js", example("mandala")]).stdout, "// गते गते पारगते पारसंगते बोधि स्वाहा\n");
  const dir = temp();
  const file = join(dir, "broken.ss");
  writeFileSync(file, "ॐ गं गणपतये नमः\nयदि ( ॐ\nगते गते पारगते पारसंगते बोधि स्वाहा\n");
  const result = ss(["run", file]);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
});

test("to-js --strip выдаёт исполнимый JavaScript", () => {
  const dir = temp();
  const file = join(dir, "maya.mjs");
  assert.equal(ss(["to-js", example("maya"), "--strip", "-o", file]).status, 0);
  assert.equal(node(file).stdout, EXPECTED.maya);
});

test("самхита и пада не меняют смысла программы", () => {
  const dir = temp();
  for (const name of ["fizzbuzz", "hemachandra", "varna", "tapas", "maya"]) {
    const source = readFileSync(example(name), "utf8");
    const dense = samhita(source);
    assert.ok(dense.length < source.length);
    assert.doesNotMatch(dense, /॥/);
    const variants = { samhita: dense, pada: pada(dense), twice: samhita(pada(dense)) };
    assert.equal(variants.twice, dense, name);
    for (const [kind, text] of Object.entries(variants)) {
      const file = join(dir, `${name}-${kind}.ss`);
      writeFileSync(file, text);
      assert.equal(ss(["run", file]).stdout, EXPECTED[name], `${name} ${kind}`);
    }
  }
});

test("пада не трогает уже отформатированные примеры", () => {
  for (const name of Object.keys(EXPECTED)) {
    const source = readFileSync(example(name), "utf8");
    assert.equal(pada(source), source, name);
  }
});

test("чхандас: слоги, вес и размер", () => {
  assert.deepEqual(scan("ॐ गं गणपतये नमः"), { syllables: 9, pattern: "ऽऽ।।।।ऽ।ऽ", meter: "बृहती" });
  // первая пада Бхагавад-гиты: ануштубх
  assert.deepEqual(scan("धर्मक्षेत्रे कुरुक्षेत्रे"), { syllables: 8, pattern: "ऽऽऽऽ।ऽऽऽ", meter: "अनुष्टुभ्" });
  assert.equal(scan("const x = 1;").syllables, 0);
  assert.match(chandas(readFileSync(example("hemachandra"), "utf8")), /Слогов: \d+\./);
});

test("упанишада отвечает на вопросы", () => {
  const input = "नित्य क = २० + २२ ॐ\nक\nक / ०\nअज्ञातम्\n[१, २].map((न: संख्या) => न * २)\n";
  const result = ss(["upanishad"], { input });
  assert.match(result.stdout, /गुरु: ४२/);
  assert.match(result.stdout, /गुरु: अनन्त/);
  assert.match(result.stdout, /कर्मफल: ReferenceError/);
  assert.match(result.stdout, /गुरु: \[ 2, 4 \]/);
});

test("самохостинг: lib/ — это src/*.ss, переведённые самим транслятором", async () => {
  const { build } = await import("../scripts/build.js");
  const dir = temp();
  const files = await build(join(root, "lib"), dir);
  assert.ok(files.includes("anuvada.js") && files.length >= 10);
  for (const file of files) {
    assert.equal(readFileSync(join(dir, file), "utf8"), readFileSync(join(root, "lib", file), "utf8"), file);
  }
  assert.deepEqual(readdirSync(join(root, "lib")).sort(), files);
});

test("исходники транслятора переживают перевод в TypeScript и обратно", async () => {
  const { toJs } = await import("../lib/anuvada.js");
  for (const file of readdirSync(join(root, "src"))) {
    assert.ok(file.endsWith(".ss"), `в src/ затесался не Санскрипт: ${file}`);
    const source = readFileSync(join(root, "src", file), "utf8");
    const result = toJs(source);
    assert.equal(fromJs(result.code, { typed: result.typed }), source, file);
  }
});
