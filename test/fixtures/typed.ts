// Только срезаемый синтаксис TypeScript.
import type { Answer } from "./types.ts";

interface Named {
  readonly name: string;
  age?: number;
}

type Pair<A, B> = [A, B];
type Keys = keyof Named;
type Elem<T> = T extends (infer U)[] ? U : never;

abstract class Being implements Named {
  readonly name: string;
  private karma: number = 0;
  protected static total: number = 0;
  constructor(name: string) {
    this.name = name;
    Being.total++;
  }
  abstract speak(): string;
  act(deeds: number): this {
    this.karma += deeds;
    return this;
  }
  public get fate(): "up" | "down" {
    return this.karma >= 0 ? "up" : "down";
  }
  static get count(): number {
    return Being.total;
  }
}

class Human extends Being {
  override speak(): string {
    return `${this.name} speaks`;
  }
}

function isBeing(value: unknown): value is Being {
  return value instanceof Being;
}

function first<T>(items: T[]): T | undefined {
  return items[0];
}

const identity = <T,>(value: T): T => value;
const pair: Pair<string, number> = ["a", 1];
const loose: any = { deep: { value: 3 } };
const config = { level: 1 } satisfies { level: number };
const human = new Human("Arjuna").act(3).act(-1);
const maybe: Being | null = human;
const key: Keys = "name";
const answer: Answer = 42;
let nothing: void = undefined;
const compare = (a: number, b: number): boolean => a < b && b > a;

function fail(message: string): never {
  throw new Error(message);
}

console.log(human.speak(), human.fate, Being.count, isBeing(human), isBeing(1));
console.log(first<number>([1, 2]), identity<string>("x"), pair[0], (loose as { deep: { value: number } }).deep.value);
console.log(config.level, maybe!.name, human[key], answer, nothing, compare(1, 2));
try {
  fail("never returns");
} catch (error) {
  console.log((error as Error).message);
}
