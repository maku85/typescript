---
title: TypeScript
description: TypeScript from the basics to the type system features used in real projects.
---

TypeScript is JavaScript with types. You describe the shape of your data, and TypeScript checks your code **before** it runs: wrong arguments, missing fields, values that might be `undefined`. Then the types are removed and what runs is plain JavaScript.

**Who it is for:** people who know the basics of JavaScript (variables, functions, objects, arrays) and want to write it with types. If you have never written JavaScript, start there first.

**How to run the examples:** recent versions of Node (22.18 and later) run `.ts` files directly: `node file.ts`. Node removes the types **without checking them**: to check them, run `npx tsc --noEmit --strict file.ts`, or use an editor like VS Code, which checks as you type.

| Group | Lessons |
|---|---|
| **Basics** | [Why TypeScript](lessons/basics/why-typescript/), [Basic types and inference](lessons/basics/basic-types/), [Functions](lessons/basics/functions/), [Objects and interfaces](lessons/basics/objects-and-interfaces/), [Arrays and tuples](lessons/basics/arrays-and-tuples/) |
| **Core** | [Union types and narrowing](lessons/core/unions-and-narrowing/), [Discriminated unions](lessons/core/discriminated-unions/), [Generics](lessons/core/generics/), [Classes](lessons/core/classes/) |
| **Advanced types** | [Utility types](lessons/advanced/utility-types/), [keyof, typeof and mapped types](lessons/advanced/keyof-and-mapped-types/), [satisfies and as const](lessons/advanced/satisfies-and-as-const/) |
| **In practice** | [tsconfig and strict mode](lessons/practice/tsconfig-and-strict/), [Typing external data](lessons/practice/typing-external-data/) |

When you are done, the [Design Patterns](https://maku85.github.io/design-patterns/) lessons use everything you learned here.

Start with [Why TypeScript](lessons/basics/why-typescript/).
