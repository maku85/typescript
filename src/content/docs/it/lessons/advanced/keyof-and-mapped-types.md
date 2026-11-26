---
title: keyof, typeof e mapped types
description: Ricavare tipi dai valori, elencare le chiavi di un tipo e trasformare ogni campo di un tipo.
sidebar:
  order: 2
---

## Cosa e perché

Gli [utility types](../utility-types/) come `Partial` non sono magia: sono scritti con pochi strumenti che puoi usare anche tu.

- `typeof value` (in una posizione di tipo) dà il tipo di un valore.
- `keyof T` dà la union delle chiavi di `T`.
- `T[K]` dà il tipo del campo `K` di `T`.
- Un **mapped type** `{ [K in keyof T]: ... }` costruisce un nuovo tipo passando per ogni chiave di `T`.

Con questi, i tipi seguono i tuoi dati invece di essere scritti due volte.

## Esempio minimo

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

Aggiungi un campo a `defaults`, e `Settings`, `SettingKey` e `getSetting` lo conoscono subito.

`typeof` ha due significati: nel codice normale è JavaScript (`typeof x === 'string'`); dopo `type X =` è TypeScript e dà il tipo di un valore.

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

`Partial` è esattamente questa idea: `type Partial<T> = { [K in keyof T]?: T[K] }`.

I mapped types possono anche rinominare le chiavi con `as` e i template literal types:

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

## Errori comuni

- **Aspettarsi che `Object.keys` restituisca `keyof T`.** Restituisce `string[]`, apposta: a runtime un oggetto può avere più chiavi di quelle che dice il suo tipo.
- **Tipi che nessuno sa leggere.** Tre mapped types annidati con logica condizionale possono essere ingegnosi, e impossibili da mantenere. Se un'interfaccia semplice è più chiara, scrivi l'interfaccia.
- **Confondere i due `typeof`.** `typeof defaults === 'object'` è un controllo a runtime; `type S = typeof defaults` è un tipo.

## Esercizio

Scrivi due mapped types:

- `Mutable<T>`: come `T` ma senza `readonly` (suggerimento: `-readonly` toglie il modificatore),
- `Nullable<T>`: come `T` ma ogni campo può essere anche `null`.

Provali su `interface Config { readonly host: string; readonly port: number }`.

<details>
<summary>Soluzione</summary>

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

`-readonly` toglie il modificatore, e `-?` toglie l'opzionalità: è così che è scritto `Required<T>`.

</details>

## Approfondimenti

- [Utility types](../utility-types/)
- [satisfies e as const](../satisfies-and-as-const/)
- [TypeScript Handbook: Mapped Types (in inglese)](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)
