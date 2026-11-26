---
title: Utility types
description: Build new types from existing ones with Partial, Pick, Omit, Record, ReturnType and friends.
sidebar:
  order: 1
---

## What and why

You have a `User` type. An update form needs "every field optional, except the id, which cannot change". A public profile needs "only id and name". Writing these types by hand means keeping three copies in sync.

**Utility types** are generic types that come with TypeScript and **derive** new types from existing ones. Change `User`, and every derived type follows.

## Minimal example

```ts
interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

type UserUpdate = Partial<Omit<User, 'id'>>; // every field optional, and no id
type PublicUser = Pick<User, 'id' | 'name'>;
type UsersByRole = Record<User['role'], PublicUser[]>;

function updateUser(user: User, changes: UserUpdate): User {
  return { ...user, ...changes };
}

const ada: User = { id: 1, name: 'Ada', email: 'ada@example.com', role: 'admin' };
console.log(updateUser(ada, { email: 'ada@lovelace.dev' }).email); // ada@lovelace.dev

// @ts-expect-error: Object literal may only specify known properties, and 'id' does not exist in type 'Partial<Omit<User, "id">>'.
updateUser(ada, { id: 2 });

const byRole: UsersByRole = { admin: [{ id: 1, name: 'Ada' }], member: [] };
console.log(byRole.admin.length, byRole.member.length); // 1 0
```

| Utility | Result |
|---|---|
| `Partial<T>` | every field optional |
| `Required<T>` | every field required |
| `Readonly<T>` | every field read-only |
| `Pick<T, K>` | only the fields `K` |
| `Omit<T, K>` | every field except `K` |
| `Record<K, V>` | an object with keys `K` and values `V` |

## Types from functions

```ts
function createSession(userId: number, ttlMinutes = 30) {
  return { userId, expiresAt: Date.now() + ttlMinutes * 60_000 };
}

type Session = ReturnType<typeof createSession>;     // { userId: number; expiresAt: number }
type SessionArgs = Parameters<typeof createSession>; // [userId: number, ttlMinutes?: number]

const args: SessionArgs = [7];
const session: Session = createSession(...args);
console.log(session.userId); // 7
```

`typeof createSession` is the type of the function; `ReturnType` extracts what it returns. When the function changes, `Session` changes with it. `Awaited<T>` does the same for promises: `Awaited<Promise<string>>` is `string`.

## Common mistakes

- **`Omit` does not check the keys.** `Omit<User, 'emial'>` (typo) compiles and removes nothing. `Pick` does check them.
- **`Partial` allows an empty object.** `updateUser(ada, {})` is valid. If at least one field is required, you need a stricter type or a runtime check.
- **`Partial` is shallow.** Nested objects keep their required fields. There is no built-in "deep partial".
- **Copying types by hand.** If two types must always match, derive one from the other.

## Exercise

Given this type:

```ts
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}
```

Define `NewProduct` (everything except `id`) and `ProductPreview` (only `id`, `title` and `price`, read-only). Then write `createProduct(input: NewProduct): Product` that assigns ids 1, 2, 3... and use its result as a `ProductPreview`.

<details>
<summary>Solution</summary>

```ts
type NewProduct = Omit<Product, 'id'>;
type ProductPreview = Readonly<Pick<Product, 'id' | 'title' | 'price'>>;

let nextId = 1;

function createProduct(input: NewProduct): Product {
  return { id: nextId++, ...input };
}

const mug = createProduct({ title: 'Mug', price: 8, stock: 20 });
const preview: ProductPreview = mug; // a Product has every field a preview needs
console.log(preview); // { id: 1, title: 'Mug', price: 8, stock: 20 }
```

`preview` is the same object: the extra `stock` field is still there at runtime. The type only limits what your code can **use** through `preview`.

</details>

## Further reading

- [keyof, typeof and mapped types](../keyof-and-mapped-types/): how these utilities are built
- [Generics](../../core/generics/)
- [TypeScript Handbook: Utility Types](https://www.typescriptlang.org/docs/handbook/utility-types.html)
