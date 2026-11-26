---
title: keyof, typeof and mapped types
description: Get types from values, list the keys of a type, and transform every field of a type.
sidebar:
  order: 2
---

## What and why

[Utility types](../utility-types/) like `Partial` are not magic: they are written with a few tools you can use too.

- `typeof value` (in a type position) gives the type of a value.
- `keyof T` gives the union of the keys of `T`.
- `T[K]` gives the type of the field `K` of `T`.
- A **mapped type** `{ [K in keyof T]: ... }` builds a new type by going through every key of `T`.

With these, types follow your data instead of being written twice.

## Minimal example

```ts
const defaults = { theme: 'light', fontSize: 14, showTips: true };

type Settings = typeof defaults;  // { theme: string; fontSize: number; showTips: boolean }
type SettingKey = keyof Settings; // 'theme' | 'fontSize' | 'showTips'

function getSetting<K extends SettingKey>(settings: Settings, key: K): Settings[K] {
  return settings[key];
}

const fontSize = getSetting(defaults, 'fontSize'); // type: number
console.log(fontSize + 2); // 16

// @ts-expect-error: Argument of type '"color"' is not assignable to parameter of type '"fontSize" | "showTips" | "theme"'.
getSetting(defaults, 'color');
```

Add a field to `defaults`, and `Settings`, `SettingKey` and `getSetting` know about it.

`typeof` has two meanings: in normal code it is JavaScript (`typeof x === 'string'`); after `type X =` it is TypeScript and gives the type of a value.

## Mapped types

```ts
type Flags<T> = { [K in keyof T]: boolean };

type Changed = Flags<Settings>; // { theme: boolean; fontSize: boolean; showTips: boolean }

function changedKeys(before: Settings, after: Settings): Changed {
  return {
    theme: before.theme !== after.theme,
    fontSize: before.fontSize !== after.fontSize,
    showTips: before.showTips !== after.showTips,
  };
}

console.log(changedKeys(defaults, { ...defaults, fontSize: 16 })); // { theme: false, fontSize: true, showTips: false }
```

`Partial` is exactly this idea: `type Partial<T> = { [K in keyof T]?: T[K] }`.

Mapped types can also rename keys with `as` and template literal types:

```ts
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };

type SettingsGetters = Getters<Settings>; // { getTheme: () => string; getFontSize: () => number; getShowTips: () => boolean }

const getters: SettingsGetters = {
  getTheme: () => defaults.theme,
  getFontSize: () => defaults.fontSize,
  getShowTips: () => defaults.showTips,
};

console.log(getters.getFontSize()); // 14
```

## Common mistakes

- **Expecting `Object.keys` to return `keyof T`.** It returns `string[]`, on purpose: at runtime an object can have more keys than its type says.
- **Types nobody can read.** Three nested mapped types with conditional logic may be clever, and impossible to maintain. If a plain interface is clearer, write the interface.
- **Confusing the two `typeof`s.** `typeof defaults === 'object'` is a runtime check; `type S = typeof defaults` is a type.

## Exercise

Write two mapped types:

- `Mutable<T>`: like `T` but without `readonly` (hint: `-readonly` removes the modifier),
- `Nullable<T>`: like `T` but every field can also be `null`.

Try them on `interface Config { readonly host: string; readonly port: number }`.

<details>
<summary>Solution</summary>

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type Nullable<T> = { [K in keyof T]: T[K] | null };

interface Config {
  readonly host: string;
  readonly port: number;
}

const draft: Mutable<Config> = { host: 'localhost', port: 3000 };
draft.port = 8080; // allowed: readonly was removed

const unknownHost: Nullable<Config> = { host: null, port: 8080 };

console.log(draft.port, unknownHost.host); // 8080 null
```

`-readonly` removes the modifier, and `-?` removes optionality: that is how `Required<T>` is written.

</details>

## Further reading

- [Utility types](../utility-types/)
- [satisfies and as const](../satisfies-and-as-const/)
- [TypeScript Handbook: Mapped Types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
