---
title: Functions
description: Typing parameters and return values, optional and default parameters, and functions as values.
sidebar:
  order: 3
---

## What and why

Functions are where types help the most: they are the contract between the code that calls and the code that is called. If the parameters are typed, every call is checked, and the editor shows what to pass.

TypeScript **cannot infer parameter types** from inside the function: you must write them. Return types it can infer, but writing them on important functions makes mistakes show up in the right place.

## Minimal example

```ts
function greet(name: string, greeting = 'Hello'): string {
  return `${greeting}, ${name}!`;
}

function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

function log(message: string, level?: 'info' | 'error'): void {
  console.log(`[${level ?? 'info'}] ${message}`);
}

console.log(greet('Ada'));       // Hello, Ada!
console.log(greet('Ada', 'Hi')); // Hi, Ada!
console.log(sum(1, 2, 3));       // 6
log('Server started');           // [info] Server started
log('Disk full', 'error');       // [error] Disk full
```

- `greeting = 'Hello'` is a **default** value: the type `string` is inferred from it.
- `...numbers: number[]` collects any number of arguments in an array.
- `level?` is **optional**: inside the function its type is `'info' | 'error' | undefined`.
- `void` means "returns nothing useful".

## Functions as values

A function can be stored in a variable or passed to another function. Its type describes parameters and result:

```ts
type Formatter = (value: number) => string;

const euro: Formatter = (value) => `€${value.toFixed(2)}`; // value is inferred as number

function formatAll(values: number[], format: Formatter): string[] {
  return values.map(format);
}

console.log(formatAll([1, 2.5], euro)); // [ '€1.00', '€2.50' ]
```

When a function is assigned to a typed variable or passed as an argument, TypeScript infers its parameter types from the context: `euro` does not need `value: number`.

## Common mistakes

- **Untyped parameters.** In strict mode, `function f(x)` is an error ("implicitly has an 'any' type"). That is good: write the type.
- **Optional before required.** `function f(a?: string, b: number)` is not allowed. Optional parameters go last.
- **`Function` as a type.** It accepts any function and checks nothing about its parameters. Write the real signature: `(value: number) => string`.
- **A boolean flag that changes everything.** `save(data, true)` is hard to read. Two functions, or an options object `{ overwrite: true }`, are clearer.

## Exercise

A price goes through a list of rules, each one a function from price to price. Write the type `PriceRule`, two rules (`tenPercentOff` and `minusFive`), and `applyRules(price, rules)` that applies them in order.

<details>
<summary>Solution</summary>

```ts
type PriceRule = (price: number) => number;

const tenPercentOff: PriceRule = (price) => price * 0.9;
const minusFive: PriceRule = (price) => price - 5;

function applyRules(price: number, rules: PriceRule[]): number {
  return rules.reduce((current, rule) => rule(current), price);
}

console.log(applyRules(100, [tenPercentOff, minusFive])); // 85
console.log(applyRules(100, []));                         // 100
```

Each rule is a small [Strategy](https://maku85.github.io/design-patterns/lessons/behavioral/strategy/): the same idea from the Design Patterns lessons.

</details>

## Further reading

- [Basic types and inference](../basic-types/)
- [Objects and interfaces](../objects-and-interfaces/)
- [TypeScript Handbook: More on Functions](https://www.typescriptlang.org/docs/handbook/2/functions.html)
