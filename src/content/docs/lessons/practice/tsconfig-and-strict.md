---
title: tsconfig and strict mode
description: Configure a TypeScript project, and why strict mode is not optional.
sidebar:
  order: 1
---

## What and why

In a real project you do not pass options to `tsc` every time: you write them once in a `tsconfig.json` at the root. It says which files to check and **how strictly**.

The most important option is `strict`. Without it, TypeScript lets through the bugs you most want it to catch, like using a value that may be `undefined`.

## Minimal example

```ts
function findUser(id: number): { name: string } | undefined {
  return id === 1 ? { name: 'Ada' } : undefined;
}

const found = findUser(2);

try {
  // @ts-expect-error: 'found' is possibly 'undefined'.
  console.log(found.name);
} catch (error) {
  console.log((error as Error).message); // Cannot read properties of undefined (reading 'name')
}

console.log(found?.name ?? 'not found'); // not found
```

That error exists only with strict mode (`strictNullChecks`, to be precise). Without it, TypeScript accepts `found.name`, and the code crashes at runtime.

## A tsconfig for Node

A good starting point for a project that runs `.ts` files with Node:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

| Option | What it does |
|---|---|
| `strict` | turns on the whole family of strict checks (`noImplicitAny`, `strictNullChecks` and others) |
| `noUncheckedIndexedAccess` | `list[0]` has type `T \| undefined`, because the item may not exist |
| `erasableSyntaxOnly` | forbids syntax that Node cannot just strip (enums, parameter properties) |
| `verbatimModuleSyntax` | imports and exports are written exactly as they will run |
| `allowImportingTsExtensions` | allows `import { x } from './x.ts'`, which Node requires |
| `noEmit` | only check: Node runs the `.ts` files, `tsc` does not produce JavaScript |
| `skipLibCheck` | does not re-check the type files of your dependencies (faster) |

With `"module": "nodenext"`, the `package.json` must contain `"type": "module"`, otherwise TypeScript treats the files as old CommonJS modules and rejects `import`.

Then `npx tsc` (without file names) checks the whole project. `npx tsc --init` creates a `tsconfig.json` with recommended options and a comment for each: recent versions already turn on `strict`.

## Common mistakes

- **Turning off `strict` to make errors go away.** The errors are real bugs. On an old JavaScript project, turn strict on and fix file by file.
- **`// @ts-ignore` everywhere.** It hides any error on the next line, even future ones. If you really must, use `// @ts-expect-error` with a reason: it fails when the error is gone.
- **Different settings in the editor and in CI.** Both must use the same `tsconfig.json`, or code that passes locally fails in CI.
- **Thinking `skipLibCheck` hides your errors.** It only skips `.d.ts` files. Your code is still checked.

## Exercise

This function compiles without strict mode, and crashes when it is called without a name:

```ts nocheck
function initials(fullName?: string): string {
  return fullName.split(' ').map((part) => part[0]).join('');
}
```

Make it compile with `strict` on, returning `?` when there is no name, and uppercase initials otherwise.

<details>
<summary>Solution</summary>

```ts
function initials(fullName?: string): string {
  if (!fullName) return '?';
  return fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

console.log(initials('ada lovelace'), initials()); // AL ?
```

`if (!fullName)` also covers the empty string, which would otherwise return `''`.

</details>

## Further reading

- [Why TypeScript](../../basics/why-typescript/)
- [Typing external data](../typing-external-data/)
- [TSConfig Reference](https://www.typescriptlang.org/tsconfig/)
