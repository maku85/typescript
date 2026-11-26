---
title: Generics
description: Scrivere funzioni e tipi che funzionano con qualunque tipo, tenendo traccia di quale.
sidebar:
  order: 3
---

## Cosa e perché

Una funzione che restituisce il primo elemento di un array funziona allo stesso modo con numeri, stringhe o utenti. Con `any` perdi il tipo del risultato. Con una funzione diversa per ogni tipo ti ripeti.

I **generics** sono parametri di tipo: segnaposto, di solito chiamati `T`, che vengono riempiti quando la funzione viene usata. La funzione funziona con qualunque tipo, e TypeScript ricorda ogni volta quale era.

## Esempio minimo

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}

const n = first([1, 2, 3]);  // T is number, so n is number | undefined
const s = first(['a', 'b']); // T is string

console.log(n, s); // 1 a
```

Raramente scrivi `first<number>(...)`: TypeScript deduce `T` dagli argomenti.

## Vincoli

A volte `T` non può essere *qualunque cosa*: deve avere una certa proprietà. `extends` fissa questo requisito:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}

console.log(longest('apple', 'fig'));    // apple
console.log(longest([1, 2], [1, 2, 3])); // [ 1, 2, 3 ]

// @ts-expect-error: Argument of type 'number' is not assignable to parameter of type '{ length: number; }'.
longest(10, 20);
```

Un vincolo molto comune è `keyof`: "una delle chiavi di `T`".

```ts
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}

const users = [
  { name: 'Ada', age: 36 },
  { name: 'Alan', age: 41 },
];

console.log(pluck(users, 'name')); // [ 'Ada', 'Alan' ]
console.log(pluck(users, 'age'));  // [ 36, 41 ]

// @ts-expect-error: Argument of type '"email"' is not assignable to parameter of type '"age" | "name"'.
pluck(users, 'email');
```

`T[K]` significa "il tipo della proprietà `K` di `T`": `string` per `'name'`, `number` per `'age'`.

## Tipi generici

Anche i tipi possono avere parametri:

```ts
type ApiResponse<T> = { ok: true; data: T } | { ok: false; error: string };

function wrap<T>(data: T): ApiResponse<T> {
  return { ok: true, data };
}

const response = wrap({ id: 7, title: 'Mug' });
if (response.ok) console.log(response.data.title); // Mug
```

`Array<T>`, `Promise<T>`, `Map<K, V>` sono tutti tipi generici che usi già.

## Errori comuni

- **Un parametro di tipo usato una volta sola.** `function log<T>(value: T): void` non guadagna niente rispetto a `value: unknown`. I generics servono quando **collegano** dei tipi: un input a un output, due parametri tra loro.
- **Scrivere a mano gli argomenti di tipo.** `first<number>([1, 2])` è rumore quando l'inferenza funziona.
- **`any` al posto di un generic.** `function first(items: any[]): any` compila, e da lì in poi perde ogni tipo.
- **Troppi parametri di tipo.** `<T, U, V, W>` è il segno che la funzione fa troppe cose, o che i tipi sono troppo ingegnosi.

## Esercizio

Scrivi `groupBy(items, keyOf)`: riceve una lista di qualunque tipo e una funzione che restituisce una chiave stringa per ogni elemento, e restituisce un oggetto con una lista di elementi per ogni chiave.

<details>
<summary>Soluzione</summary>

```ts
function groupBy<T>(items: T[], keyOf: (item: T) => string): Record<string, T[]> {
  const groups: Record<string, T[]> = {};
  for (const item of items) {
    const key = keyOf(item);
    (groups[key] ??= []).push(item);
  }
  return groups;
}

const words = ['apple', 'avocado', 'banana', 'blueberry', 'cherry'];
console.log(groupBy(words, (word) => word[0]));
// {
//   a: [ 'apple', 'avocado' ],
//   b: [ 'banana', 'blueberry' ],
//   c: [ 'cherry' ]
// }
```

`T` collega la lista in ingresso, il parametro di `keyOf` e le liste nel risultato: `word` è una `string` senza scriverlo. Il JavaScript recente ha anche un `Object.groupBy` integrato, che funziona allo stesso modo.

</details>

## Approfondimenti

- [Union e narrowing](../unions-and-narrowing/)
- [Utility types](../../advanced/utility-types/): tipi generici che arrivano con TypeScript
- [TypeScript Handbook: Generics (in inglese)](https://www.typescriptlang.org/docs/handbook/2/generics.html)
