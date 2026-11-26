---
title: Tipi di base e inferenza
description: I tipi primitivi, come TypeScript li deduce, e la differenza tra any e unknown.
sidebar:
  order: 2
---

## Cosa e perché

Ogni valore ha un tipo: `string`, `number`, `boolean`, `null`, `undefined`, e pochi altri. TypeScript deve conoscerli per controllare il codice, ma quasi sempre **non devi scriverli tu**: TypeScript li ricava dal valore. Si chiama **inferenza**.

Sapere quando TypeScript deduce un tipo, e quando invece devi scriverlo, è la prima cosa da imparare.

## Esempio minimo

```ts
let title = 'TypeScript'; // inferred: string
const version = 7;        // inferred: 7 (a const never changes, so its type is the exact value)
let count: number = 0;    // explicit annotation: allowed, but not needed here
let ready = false;        // inferred: boolean

count = 3;
// @ts-expect-error: Type 'string' is not assignable to type 'number'.
count = 'three';

console.log(title, version, ready); // TypeScript 7 false
```

`7` come tipo è un **tipo letterale**: l'unico valore ammesso è `7`. I tipi letterali sono molto utili nelle union, come vedrai in [Union e narrowing](../../core/unions-and-narrowing/).

## null e undefined

Con la strict mode attiva, `null` e `undefined` sono tipi separati: una `string` non può essere `undefined`, a meno che tu non lo dica.

```ts
let nickname: string | undefined; // either a string or undefined

console.log(nickname?.toUpperCase() ?? 'no nickname'); // no nickname

nickname = 'ada';
console.log(nickname.toUpperCase()); // ADA: after the assignment, TypeScript knows it is a string
```

`?.` si ferma se il valore è `null` o `undefined`; `??` in quel caso dà un valore predefinito.

## any e unknown

Tutti e due significano "potrebbe essere qualunque cosa", ma si comportano in modo opposto:

- `any` spegne il controllo: puoi farci qualunque cosa, anche cose che fanno crashare il programma.
- `unknown` non permette niente finché non controlli cos'è.

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}

const data = parse('{"answer": 42}');

// @ts-expect-error: 'data' is of type 'unknown'.
data.answer;

if (typeof data === 'object' && data !== null && 'answer' in data) {
  console.log(data.answer); // 42
}
```

`JSON.parse` restituisce `any`. Avvolgerlo in una funzione che restituisce `unknown` obbliga chi usa i dati a controllarli prima.

## Errori comuni

- **Annotare tutto.** `const name: string = 'Ada'` ripete quello che TypeScript sa già. Annota i parametri e i valori restituiti dalle funzioni; per il resto lascia fare all'inferenza.
- **`any` per far sparire gli errori.** L'errore sparisce; il bug no. Usa `unknown` e controlla il valore.
- **`String`, `Number`, `Boolean` con la maiuscola.** Sono oggetti contenitore. I tipi sono in minuscolo: `string`, `number`, `boolean`.
- **Array vuoti senza tipo.** `const list = []` parte con un tipo poco chiaro. Scrivi `const list: string[] = []`.

## Esercizio

Scrivi `describe(value: unknown): string` che restituisce:

- `string of length N` per le stringhe,
- `number N` per i numeri,
- `something else` per tutto il resto.

<details>
<summary>Soluzione</summary>

```ts
function describe(value: unknown): string {
  if (typeof value === 'string') return `string of length ${value.length}`;
  if (typeof value === 'number') return `number ${value}`;
  return 'something else';
}

console.log(describe('hello')); // string of length 5
console.log(describe(42));      // number 42
console.log(describe(null));    // something else
```

Dopo `typeof value === 'string'`, TypeScript sa che `value` è una stringa, quindi `value.length` è permesso. Si chiama **narrowing** (restringimento del tipo).

</details>

## Approfondimenti

- [Perché TypeScript](../why-typescript/)
- [Funzioni](../functions/)
- [TypeScript Handbook: Everyday Types (in inglese)](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html)
