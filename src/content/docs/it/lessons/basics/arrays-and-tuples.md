---
title: Array e tuple
description: Array tipizzati, array in sola lettura, e tuple per liste di lunghezza fissa.
sidebar:
  order: 5
---

## Cosa e perché

Un **array** è una lista di lunghezza qualsiasi in cui ogni elemento ha lo stesso tipo: `number[]`. Una **tupla** è una lista di lunghezza fissa in cui ogni posizione ha il suo tipo: `[string, number]`.

Gli array sono ovunque. Le tuple sono meno comuni, ma utili quando una funzione restituisce due o tre valori insieme.

## Esempio minimo

```ts
const scores: number[] = [90, 72, 85];
const names: Array<string> = ['Ada', 'Alan']; // same as string[]

const best = Math.max(...scores);
const passed = scores.filter((s) => s >= 80);    // inferred: number[]
const labels = scores.map((s) => `${s} points`); // inferred: string[]

console.log(best, passed, names.length); // 90 [ 90, 85 ] 2
console.log(labels); // [ '90 points', '72 points', '85 points' ]
```

I metodi degli array conservano i tipi: `map` con una funzione che restituisce una stringa dà uno `string[]`.

## Array in sola lettura

```ts
const steps: readonly string[] = ['plan', 'build', 'ship'];

// @ts-expect-error: Property 'push' does not exist on type 'readonly string[]'.
steps.push('celebrate');

console.log(steps.length); // 4: like every type, readonly is not enforced at runtime
```

`readonly string[]` è un ottimo tipo per i **parametri** delle funzioni: promette a chi chiama che la funzione non modificherà il suo array.

## Tuple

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

I nomi (`min`, `max`, `start`, `end`) sono solo documentazione: compaiono nell'editor, non nel codice.

## Errori comuni

- **Leggere oltre la fine.** `scores[10]` ha tipo `number`, ma il suo valore è `undefined`. L'opzione `noUncheckedIndexedAccess` fa aggiungere a TypeScript `| undefined` a ogni accesso per indice: vedi [tsconfig e strict mode](../../practice/tsconfig-and-strict/).
- **Tuple che crescono.** Una tupla con cinque posizioni è difficile da leggere: `user[3]` non dice niente. Usa un oggetto con campi con un nome.
- **Modificare un array ricevuto.** `sort()` e `reverse()` modificano l'originale. Prima copia (`[...list].sort()`), oppure usa `toSorted()`.
- **Array misti per sbaglio.** `[1, 'two']` viene dedotto come `(string | number)[]`. Se intendevi una coppia, scrivi il tipo della tupla.

## Esercizio

Scrivi `splitAt(list, index)` che riceve uno `string[]` e restituisce una tupla `[before, after]`: gli elementi prima di `index`, e il resto.

<details>
<summary>Soluzione</summary>

```ts
function splitAt(list: readonly string[], index: number): [before: string[], after: string[]] {
  return [list.slice(0, index), list.slice(index)];
}

const [before, after] = splitAt(['a', 'b', 'c', 'd'], 1);
console.log(before, after); // [ 'a' ] [ 'b', 'c', 'd' ]
```

Il parametro è `readonly string[]`: `slice` non modifica l'array, e il tipo lo dice.

</details>

## Approfondimenti

- [Oggetti e interfacce](../objects-and-interfaces/)
- [Union e narrowing](../../core/unions-and-narrowing/)
- [TypeScript Handbook: Tuple Types (in inglese)](https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types)
