---
title: Typing external data
description: Types do not check data from outside. Validate it at the boundary and get typed values back.
sidebar:
  order: 2
---

## What and why

TypeScript checks **your code**. It cannot check data that arrives while the program runs: a JSON file, a form, an API response. `JSON.parse` returns `any`, and `response.json()` too. If you write `as User`, TypeScript believes you, whatever the data really is.

The fix is to **validate at the boundary**: the first time external data enters your program, check it with real runtime code, and only then give it a type. From there on, the types are true.

## The problem

```ts
type User = { name: string; age: number };

const user = JSON.parse('{"name": "Ada"}') as User; // compiles: `as` trusts you
console.log(user.age + 1); // NaN: age was never there
```

## Minimal example

```ts
type User = { name: string; age: number };

function parseUser(data: unknown): User {
  if (typeof data !== 'object' || data === null) throw new Error('User must be an object');
  const { name, age } = data as Record<string, unknown>;
  if (typeof name !== 'string' || name === '') throw new Error('name must be a non-empty string');
  if (typeof age !== 'number' || !Number.isInteger(age)) throw new Error('age must be an integer');
  return { name, age };
}

for (const json of ['{"name": "Ada", "age": 36}', '{"name": "Ada"}', '[1, 2]']) {
  try {
    const user = parseUser(JSON.parse(json));
    console.log(`${user.name} is ${user.age}`);
  } catch (error) {
    console.log(`Invalid: ${(error as Error).message}`);
  }
}
// Ada is 36
// Invalid: age must be an integer
// Invalid: name must be a non-empty string
```

`parseUser` takes `unknown` (it could be anything) and returns `User` only after checking every field. It returns a **new** object with only the known fields: extra data from outside does not sneak in. This is often summed up as "parse, don't validate".

## With a library

Writing validators by hand gets long. Libraries like [Zod](https://zod.dev) and [Valibot](https://valibot.dev) let you describe the shape once, and give you both the runtime check and the type:

```ts nocheck
import { z } from 'zod';

const User = z.object({ name: z.string().min(1), age: z.number().int() });
type User = z.infer<typeof User>; // { name: string; age: number }, derived from the schema

const response = await fetch('/api/user');
const user = User.parse(await response.json()); // throws with a clear message if the data is wrong
```

## Common mistakes

- **`as` on data from outside.** It is the single most common way to bring back the bugs TypeScript is meant to prevent.
- **"It is our own API, it is fine."** APIs change, deploy at different times, and return error pages instead of JSON. Validate anyway.
- **Validating deep inside the code.** Check once, where the data enters. Code after that point can trust the types.
- **Useless error messages.** "Invalid data" does not help anyone. Say which field is wrong and why.

## Exercise

Write `parseProduct(data: unknown): Product` for `type Product = { title: string; price: number; tags: string[] }`, where the price must not be negative and every tag must be a string. Test it with a valid product and one with a negative price.

<details>
<summary>Solution</summary>

```ts
type Product = { title: string; price: number; tags: string[] };

function parseProduct(data: unknown): Product {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Product must be an object');
  const { title, price, tags } = data as Record<string, unknown>;
  if (typeof title !== 'string') throw new Error('title must be a string');
  if (typeof price !== 'number' || price < 0) throw new Error('price must be a number >= 0');
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === 'string')) {
    throw new Error('tags must be a list of strings');
  }
  return { title, price, tags };
}

console.log(parseProduct({ title: 'Mug', price: 8, tags: ['kitchen'] })); // { title: 'Mug', price: 8, tags: [ 'kitchen' ] }

try {
  parseProduct({ title: 'Mug', price: -1, tags: [] });
} catch (error) {
  console.log((error as Error).message); // price must be a number >= 0
}
```

In a real app, the function would often return a [Result](https://maku85.github.io/design-patterns/lessons/beyond-gof/result-type/) instead of throwing, so the caller has to handle invalid data.

</details>

## Further reading

- [tsconfig and strict mode](../tsconfig-and-strict/)
- [Basic types and inference](../../basics/basic-types/): `unknown` vs `any`
- [Zod documentation](https://zod.dev)
