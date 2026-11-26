---
title: satisfies and as const
description: Keep the most precise types for your constants, and check them without losing that precision.
sidebar:
  order: 3
---

## What and why

When you write a constant, TypeScript infers a fairly wide type: `['admin', 'editor']` becomes `string[]`. Often you want the exact values instead, to derive a union type from them.

- `as const` asks for the **narrowest** type: exact values, read-only.
- `satisfies Type` **checks** that a value matches a type, but keeps the precise inferred type, instead of replacing it with the wider one like an annotation does.

Together they replace many enums and many hand-written types.

## as const

```ts
const roles = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof roles)[number]; // 'admin' | 'editor' | 'viewer'

function isRole(value: string): value is Role {
  return (roles as readonly string[]).includes(value);
}

console.log(isRole('editor'), isRole('owner')); // true false
```

Without `as const`, `roles` would be `string[]` and `Role` would be just `string`. With it, the list of values exists once, at runtime, and the type is derived from it.

## satisfies

```ts
type Color = string | [r: number, g: number, b: number];

const palette = {
  primary: [79, 70, 229],
  background: '#ffffff',
} satisfies Record<string, Color>;

console.log(palette.primary[0]);               // 79: TypeScript still knows primary is a tuple
console.log(palette.background.toUpperCase()); // #FFFFFF: and that background is a string

const annotated: Record<string, Color> = { background: '#ffffff' };

// @ts-expect-error: Property 'toUpperCase' does not exist on type 'Color'.
annotated.background.toUpperCase();
```

With the annotation, every value is just a `Color`, and you would have to check which kind each time. With `satisfies`, the values are checked **and** keep their exact types.

## as is not satisfies

```ts
type Point = { x: number; y: number };

const p1 = { x: 1 } as Point; // compiles: `as` trusts you
console.log(p1.y);            // undefined

// @ts-expect-error: Property 'y' is missing in type '{ x: number; }' but required in type 'Point'.
const p2 = { x: 1 } satisfies Point;
```

`as` (a type assertion) **overrides** the checker. `satisfies` **asks** the checker. When in doubt, use `satisfies`.

## Common mistakes

- **`as` to silence an error.** The error was telling you something. `as` hides it until runtime.
- **`as const` on data you will change.** Everything becomes read-only. Use it for constants, not state.
- **Enums by habit.** TypeScript `enum`s generate JavaScript code, so Node's type stripping cannot run them (see [Classes](../../core/classes/), parameter properties). A union of literals, or an `as const` object, does the same job with plain JavaScript. That is the exercise.

## Exercise

Rewrite this enum as an `as const` object plus a type with the same name, and write `label(status)` that returns `Live` for published and `Not live yet` otherwise:

```ts nocheck
enum Status {
  Draft = 'draft',
  Published = 'published',
}
```

<details>
<summary>Solution</summary>

```ts
const Status = { Draft: 'draft', Published: 'published' } as const;
type Status = (typeof Status)[keyof typeof Status]; // 'draft' | 'published'

function label(status: Status): string {
  return status === Status.Published ? 'Live' : 'Not live yet';
}

console.log(label(Status.Draft), label('published')); // Not live yet Live
```

`Status.Draft` works like the enum member, and plain strings like `'published'` are accepted too, because the type is just a union of strings.

</details>

## Further reading

- [keyof, typeof and mapped types](../keyof-and-mapped-types/)
- [Union types and narrowing](../../core/unions-and-narrowing/)
- [TypeScript 4.9 release notes: satisfies](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)
