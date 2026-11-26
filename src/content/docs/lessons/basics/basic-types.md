---
title: Basic types and inference
description: The primitive types, how TypeScript infers them, and the difference between any and unknown.
sidebar:
  order: 2
---

## What and why

Every value has a type: `string`, `number`, `boolean`, `null`, `undefined`, and a few more. TypeScript needs to know them to check your code, but most of the time **you do not have to write them**: TypeScript works them out from the value. This is called **inference**.

Knowing when TypeScript infers a type, and when you must write it, is the first skill to learn.

## Minimal example

```ts
let title = 'TypeScript'; // inferred: string
const version = 7;        // inferred: 7 (a const never changes, so its type is the exact value)
let count: number = 0;    // explicit annotation: allowed, but not needed here
let ready = false;        // inferred: boolean

count = 3;
// @ts-expect-error: Type 'string' is not assignable to type 'number'.
count = 'three';

console.log(title, version, ready); // TypeScript 7 false
```

`7` as a type is a **literal type**: the only value allowed is `7`. Literal types are very useful in unions, as you will see in [Union types and narrowing](../../core/unions-and-narrowing/).

## null and undefined

With strict mode on, `null` and `undefined` are separate types: a `string` cannot be `undefined` unless you say so.

```ts
let nickname: string | undefined; // either a string or undefined

console.log(nickname?.toUpperCase() ?? 'no nickname'); // no nickname

nickname = 'ada';
console.log(nickname.toUpperCase()); // ADA: after the assignment, TypeScript knows it is a string
```

`?.` stops if the value is `null` or `undefined`; `??` gives a default in that case.

## any and unknown

Both mean "this could be anything", but they behave in opposite ways:

- `any` turns off checking: you can do anything with it, even things that crash.
- `unknown` allows nothing until you check what it is.

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}

const data = parse('{"answer": 42}');

// @ts-expect-error: 'data' is of type 'unknown'.
data.answer;

if (typeof data === 'object' && data !== null && 'answer' in data) {
  console.log(data.answer); // 42
}
```

`JSON.parse` returns `any`. Wrapping it in a function that returns `unknown` forces whoever uses the data to check it first.

## Common mistakes

- **Annotating everything.** `const name: string = 'Ada'` repeats what TypeScript already knows. Annotate function parameters and return values; let inference do the rest.
- **`any` to make errors go away.** The error is gone; the bug is not. Use `unknown` and check the value.
- **`String`, `Number`, `Boolean` with a capital letter.** Those are wrapper objects. The types are lowercase: `string`, `number`, `boolean`.
- **Empty arrays without a type.** `const list = []` starts with an unclear type. Write `const list: string[] = []`.

## Exercise

Write `describe(value: unknown): string` that returns:

- `string of length N` for strings,
- `number N` for numbers,
- `something else` for anything else.

<details>
<summary>Solution</summary>

```ts
function describe(value: unknown): string {
  if (typeof value === 'string') return `string of length ${value.length}`;
  if (typeof value === 'number') return `number ${value}`;
  return 'something else';
}

console.log(describe('hello')); // string of length 5
console.log(describe(42));      // number 42
console.log(describe(null));    // something else
```

After `typeof value === 'string'`, TypeScript knows `value` is a string, so `value.length` is allowed. This is called **narrowing**.

</details>

## Further reading

- [Why TypeScript](../why-typescript/)
- [Functions](../functions/)
- [TypeScript Handbook: Everyday Types](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
