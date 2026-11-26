---
title: Generics
description: Write functions and types that work with any type while keeping track of which one.
sidebar:
  order: 3
---

## What and why

A function that returns the first item of an array works the same for numbers, strings or users. With `any` you lose the type of the result. With a separate function for each type you repeat yourself.

**Generics** are type parameters: placeholders, usually called `T`, that are filled in when the function is used. The function works for any type, and TypeScript remembers which one it was each time.

## Minimal example

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);  // T is number, so n is number | undefined
const s = first(['a', 'b']); // T is string

console.log(n, s); // 1 a
```

You rarely write `first<number>(...)`: TypeScript infers `T` from the arguments.

## Constraints

Sometimes `T` cannot be *anything*: it must have some property. `extends` sets that requirement:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

console.log(longest('apple', 'fig'));    // apple
console.log(longest([1, 2], [1, 2, 3])); // [ 1, 2, 3 ]

// @ts-expect-error: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.
longest(10, 20);
```

A very common constraint is `keyof`: "one of the keys of `T`".

```ts
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const users = [
  { name: 'Ada', age: 36 },
  { name: 'Alan', age: 41 },
];

console.log(pluck(users, 'name')); // [ 'Ada', 'Alan' ]
console.log(pluck(users, 'age'));  // [ 36, 41 ]

// @ts-expect-error: Argument of type '"email"' is not assignable to parameter of type '"age" | "name"'.
pluck(users, 'email');
```

`T[K]` means "the type of the property `K` of `T`": `string` for `'name'`, `number` for `'age'`.

## Generic types

Types can have parameters too:

```ts
type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };

function wrap<T>(data: T): ApiResponse<T> {
  return { ok: true, data };
}

const response = wrap({ id: 7, title: 'Mug' });
if (response.ok) console.log(response.data.title); // Mug
```

`Array<T>`, `Promise<T>`, `Map<K, V>` are all generic types you already use.

## Common mistakes

- **A type parameter used only once.** `function log<T>(value: T): void` gains nothing over `value: unknown`. Generics are useful when they **link** types: an input to an output, two parameters to each other.
- **Writing type arguments by hand.** `first<number>([1, 2])` is noise when inference works.
- **`any` instead of a generic.** `function first(items: any[]): any` compiles, and loses every type after it.
- **Too many type parameters.** `<T, U, V, W>` is a sign the function does too much, or the types are too clever.

## Exercise

Write `groupBy(items, keyOf)`: it takes a list of any type and a function that returns a string key for each item, and returns an object with a list of items per key.

<details>
<summary>Solution</summary>

```ts
function groupBy<T>(items: T[], keyOf: (item: T) => string): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const item of items) {
    const key = keyOf(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}

const words = ['apple', 'avocado', 'banana', 'blueberry', 'cherry'];
console.log(groupBy(words, (word) => word[0]));
// {
//   a: [ 'apple', 'avocado' ],
//   b: [ 'banana', 'blueberry' ],
//   c: [ 'cherry' ]
// }
```

`T` links the input list, the parameter of `keyOf` and the lists in the result: `word` is a `string` without writing it. Recent JavaScript also has a built-in `Object.groupBy`, which works the same way.

</details>

## Further reading

- [Union types and narrowing](../unions-and-narrowing/)
- [Utility types](../../advanced/utility-types/): generic types that come with TypeScript
- [TypeScript Handbook: Generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)
