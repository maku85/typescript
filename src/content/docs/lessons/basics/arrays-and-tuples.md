---
title: Arrays and tuples
description: Typed arrays, read-only arrays, and tuples for fixed-size lists.
sidebar:
  order: 5
---

## What and why

An **array** is a list of any length where every item has the same type: `number[]`. A **tuple** is a list with a fixed length where each position has its own type: `[string, number]`.

Arrays are everywhere. Tuples are less common, but useful when a function returns two or three values at once.

## Minimal example

```ts
const scores: number[] = [90, 72, 85];
const names: Array<string> = ['Ada', 'Alan']; // same as string[]

const best = Math.max(...scores);
const passed = scores.filter((s) => s >= 80);    // inferred: number[]
const labels = scores.map((s) => `${s} points`); // inferred: string[]

console.log(best, passed, names.length); // 90 [ 90, 85 ] 2
console.log(labels); // [ '90 points', '72 points', '85 points' ]
```

Array methods keep the types: `map` with a function that returns a string gives a `string[]`.

## Read-only arrays

```ts
const steps: readonly string[] = ['plan', 'build', 'ship'];

// @ts-expect-error: Property 'push' does not exist on type 'readonly string[]'.
steps.push('celebrate');

console.log(steps.length); // 4: like every type, readonly is not enforced at runtime
```

`readonly string[]` is a great type for function **parameters**: it promises the caller that the function will not change their array.

## Tuples

```ts
function minMax(values: number[]): [min: number, max: number] {
  return [Math.min(...values), Math.max(...values)];
}

const [low, high] = minMax([3, 9, 1]);
console.log(low, high); // 1 9

type Interval = [start: number, end: number];

function overlap(a: Interval, b: Interval): boolean {
  return a[0] < b[1] && b[0] < a[1];
}

console.log(overlap([1, 5], [4, 8])); // true
```

The names (`min`, `max`, `start`, `end`) are only documentation: they show up in the editor, not in the code.

## Common mistakes

- **Reading past the end.** `scores[10]` has type `number`, but its value is `undefined`. The option `noUncheckedIndexedAccess` makes TypeScript add `| undefined` to every index access: see [tsconfig and strict mode](../../practice/tsconfig-and-strict/).
- **Tuples that grow.** A tuple with five positions is hard to read: `user[3]` says nothing. Use an object with named fields.
- **Changing an array you received.** `sort()` and `reverse()` change the original. Copy first (`[...list].sort()`), or use `toSorted()`.
- **Mixed arrays by accident.** `[1, 'two']` is inferred as `(string | number)[]`. If you meant a pair, write the tuple type.

## Exercise

Write `splitAt(list, index)` that takes a `string[]` and returns a tuple `[before, after]`: the items before `index`, and the rest.

<details>
<summary>Solution</summary>

```ts
function splitAt(list: readonly string[], index: number): [before: string[], after: string[]] {
  return [list.slice(0, index), list.slice(index)];
}

const [before, after] = splitAt(['a', 'b', 'c', 'd'], 1);
console.log(before, after); // [ 'a' ] [ 'b', 'c', 'd' ]
```

The parameter is `readonly string[]`: `slice` does not change the array, and the type says so.

</details>

## Further reading

- [Objects and interfaces](../objects-and-interfaces/)
- [Union types and narrowing](../../core/unions-and-narrowing/)
- [TypeScript Handbook: Tuple Types](https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types)
