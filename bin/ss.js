#!/usr/bin/env node
// Срезание типов в Node пока помечено как экспериментальное: прячем это предупреждение.
const emit = process.emit;
process.emit = function (name, data, ...rest) {
  if (name === "warning" && data && data.name === "ExperimentalWarning") return false;
  return emit.call(this, name, data, ...rest);
};

const { main } = await import("../lib/cli.js");
await main(process.argv.slice(2));
