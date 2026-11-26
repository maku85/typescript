---
title: Why TypeScript
description: What TypeScript adds to JavaScript, what it checks, and what it does not do.
sidebar:
  order: 1
---

## What and why

In JavaScript you find many bugs only when the code runs: a function receives a string instead of a number, an object has no `email` field, a value is `undefined`. Sometimes you find them in production.

TypeScript lets you write **what kind of value** each variable, parameter and return value is. A checker reads your code and reports mismatches **before** it runs. Your editor uses the same information to autocomplete and to show errors as you type.

Two things to keep in mind from the start:

- **Types are removed before the code runs.** What runs is plain JavaScript: types cost nothing at runtime, and they do not exist at runtime either.
- **Checking is a separate step.** Running a `.ts` file with Node does not check the types. The editor or `tsc` (the TypeScript compiler) does.

## Minimal example

```ts
function totalPrice(price: number, quantity: number): number {
  return price * quantity;
}

console.log(totalPrice(10, 3)); // 30

// @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
console.log(totalPrice('10', 3)); // 30: JavaScript converts '10' here, so the bug stays hidden
```

`price: number` is a **type annotation**: it says `price` must be a number. The second call is a bug: it works by luck, because `*` converts the string. With `+` instead of `*` it would return `'103'`.

:::note[How to read these lessons]
`// @ts-expect-error` marks a line that TypeScript rejects, followed by the error message you would see. It is a real TypeScript comment: if the line were correct, TypeScript would report the comment itself as an error. All examples in these lessons are checked this way.
:::

## Checking for real

```ts
function formatPrice(amount: number, currency: string): string {
  return `${amount.toFixed(2)} ${currency}`;
}

console.log(formatPrice(9.5, 'EUR')); // 9.50 EUR

try {
  // @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
  formatPrice('9.5', 'EUR');
} catch (error) {
  console.log((error as Error).message); // amount.toFixed is not a function
}
```

Without TypeScript, this mistake becomes a crash at runtime. With TypeScript, your editor underlines it while you write.

To check a file from the terminal:

```sh
npx tsc --noEmit --strict file.ts
```

`--noEmit` means "only check, do not produce JavaScript files". `--strict` turns on all the important checks: always use it (more in [tsconfig and strict mode](../../practice/tsconfig-and-strict/)).

## Common mistakes

- **Thinking types exist at runtime.** They do not. Data that comes from outside (JSON, forms, APIs) is not checked by TypeScript: see [Typing external data](../../practice/typing-external-data/).
- **`any` everywhere.** `any` turns off checking for that value. It is a way out, not a type.
- **Fighting the checker with `as`.** `value as User` tells TypeScript "trust me". If you are wrong, the bug is back.
- **Running without checking.** `node file.ts` runs code with type errors. Keep the editor or `tsc` in the loop.

## Exercise

Add types to this JavaScript function, so that TypeScript rejects `percent('50', 200)`:

```js
function percent(part, total) {
  return Math.round((part / total) * 100);
}
```

<details>
<summary>Solution</summary>

```ts
function percent(part: number, total: number): number {
  return Math.round((part / total) * 100);
}

console.log(percent(50, 200)); // 25

// @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
percent('50', 200);
```

The return type `: number` is optional here (TypeScript can work it out), but writing it documents the function and catches mistakes inside it.

</details>

## Further reading

- [Basic types and inference](../basic-types/)
- [TypeScript Handbook: The Basics](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
