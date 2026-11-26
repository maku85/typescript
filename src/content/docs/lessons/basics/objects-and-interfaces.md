---
title: Objects and interfaces
description: Describing the shape of objects with interfaces and type aliases, optional and readonly fields.
sidebar:
  order: 4
---

## What and why

Most data is objects: a user, an order, a configuration. TypeScript lets you describe their **shape** (which fields, of which types) once, give it a name, and use it everywhere.

TypeScript checks shapes, not names: any object with the right fields fits, wherever it comes from. This is called **structural typing**.

## Minimal example

```ts
interface User {
  readonly id: number;
  name: string;
  email?: string; // optional: may be missing
}

const ada: User = { id: 1, name: 'Ada' };
ada.name = 'Ada Lovelace';

// @ts-expect-error: Cannot assign to 'id' because it is a read-only property.
ada.id = 2;

console.log(ada.email?.toLowerCase() ?? 'no email'); // no email
console.log(ada); // { id: 2, name: 'Ada Lovelace' }
```

Look at the last line: `id` **did** change. `readonly` is a compile-time check, like every type: the line is rejected by TypeScript, but if you run it anyway, JavaScript does not stop it.

## Shapes, not names

```ts
interface Point {
  x: number;
  y: number;
}

function distance(p: Point): number {
  return Math.hypot(p.x, p.y);
}

const place = { x: 3, y: 4, label: 'home' };
console.log(distance(place)); // 5: place has x and y, the extra label is fine

// @ts-expect-error: Object literal may only specify known properties, and 'label' does not exist in type 'Point'.
distance({ x: 3, y: 4, label: 'home' });
```

Why is the second call an error? When you write an object **directly** where a type is expected, TypeScript assumes extra fields are typos. When the object comes from a variable, it only checks that the required fields are there.

## interface or type?

```ts
interface Admin extends User {
  permissions: string[];
}

type Product = { id: number; title: string; price: number };

const root: Admin = { id: 0, name: 'root', permissions: ['all'] };
const mug: Product = { id: 1, title: 'Mug', price: 8 };
console.log(root.permissions, mug.title); // [ 'all' ] Mug
```

For object shapes they are almost the same. A simple rule: `interface` for objects, `type` for everything else (unions, functions, tuples), which an interface cannot express.

## Common mistakes

- **Endless interface vs type debates.** Pick the rule above and move on: the difference rarely matters.
- **Optional fields for things that are always there.** Every `?` forces checks everywhere the field is used. Make a field optional only if it really can be missing.
- **Thinking `readonly` protects data at runtime.** It does not. For that you need `Object.freeze`.
- **Surprised by the "known properties" error.** It catches typos like `{ nmae: 'Ada' }`. If you really need extra fields, assign the object to a variable first, or widen the type.

## Exercise

Define a `Book` interface with a read-only `isbn`, a `title`, an optional `subtitle` and a list of `authors`. Then write `label(book)` that returns `Title: Subtitle — Author1, Author2`, or `Title — Authors` when there is no subtitle.

<details>
<summary>Solution</summary>

```ts
interface Book {
  readonly isbn: string;
  title: string;
  subtitle?: string;
  authors: string[];
}

function label(book: Book): string {
  const fullTitle = book.subtitle ? `${book.title}: ${book.subtitle}` : book.title;
  return `${fullTitle} — ${book.authors.join(', ')}`;
}

console.log(label({ isbn: '1', title: 'Design Patterns', authors: ['Gamma', 'Helm', 'Johnson', 'Vlissides'] }));
// Design Patterns — Gamma, Helm, Johnson, Vlissides

console.log(label({ isbn: '2', title: 'Refactoring', subtitle: 'Improving the Design of Existing Code', authors: ['Fowler'] }));
// Refactoring: Improving the Design of Existing Code — Fowler
```

</details>

## Further reading

- [Arrays and tuples](../arrays-and-tuples/)
- [Utility types](../../advanced/utility-types/): build new object types from existing ones
- [TypeScript Handbook: Object Types](https://www.typescriptlang.org/docs/handbook/2/objects.html)
