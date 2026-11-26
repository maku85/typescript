---
title: Union types and narrowing
description: Values that can be one of several types, and how TypeScript follows your checks to know which one.
sidebar:
  order: 1
---

## What and why

An id can be a number or a string. A size can only be `'small'`, `'medium'` or `'large'`. A function argument can be a string or a list of strings. A **union type** (`A | B`) says "one of these".

With a union you can only do what is valid for **every** member. To do more, you check which one you have: TypeScript follows your `if`s and narrows the type inside each branch. This is called **narrowing**, and it is what makes unions safe.

## Minimal example

```ts
type Id = number | string;

function formatId(id: Id): string {
  if (typeof id === 'number') {
    return `#${id.toString().padStart(4, '0')}`; // here id is a number
  }
  return id.toUpperCase(); // here id can only be a string
}

console.log(formatId(42));     // #0042
console.log(formatId('ab-7')); // AB-7
```

## Unions of literal values

```ts
type Size = 'small' | 'medium' | 'large';

const prices: Record<Size, number> = { small: 3, medium: 4, large: 5 };

function price(size: Size): number {
  return prices[size];
}

console.log(price('medium')); // 4

// @ts-expect-error: Argument of type '"huge"' is not assignable to parameter of type 'Size'.
price('huge');
```

A union of literal strings is often all you need instead of an enum: it is checked, it autocompletes, and it is just a string at runtime.

## Ways to narrow

```ts
type Cat = { meow(): string };
type Dog = { bark(): string };

function speak(pet: Cat | Dog): string {
  return 'meow' in pet ? pet.meow() : pet.bark(); // `in` checks for a property
}

console.log(speak({ bark: () => 'Woof' })); // Woof

// A type guard: a function whose return type says what it checked.
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

const input: unknown = ['a', 'b'];
if (isStringArray(input)) console.log(input.join('+')); // a+b
```

TypeScript understands `typeof`, `===`, truthiness checks, `in`, `instanceof`, `Array.isArray` and your own type guards (`value is ...`).

## Common mistakes

- **Truthiness on numbers and strings.** `if (count)` is false for `0`, and `if (text)` for `''`. If those are valid values, compare with `undefined` instead.
- **Type guards that lie.** `value is User` is a promise you make. If the check inside is incomplete, TypeScript believes you anyway.
- **`as` instead of a check.** `(id as string).toUpperCase()` compiles and crashes when `id` is a number. Narrow instead.
- **`string` where only a few values are valid.** `size: string` accepts `'mediun'`. A union of literals does not.

## Exercise

Write `lengthOf(value)` for a `string | string[] | null`: the length of a string, the total length of all the strings in an array, and `0` for `null`.

<details>
<summary>Solution</summary>

```ts
function lengthOf(value: string | string[] | null): number {
  if (value === null) return 0;
  if (Array.isArray(value)) return value.reduce((total, item) => total + item.length, 0);
  return value.length;
}

console.log(lengthOf('hello'), lengthOf(['ab', 'c']), lengthOf(null)); // 5 3 0
```

The order of the checks matters: after excluding `null` and arrays, only `string` is left.

</details>

## Further reading

- [Discriminated unions](../discriminated-unions/)
- [Basic types and inference](../../basics/basic-types/)
- [TypeScript Handbook: Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
