---
title: Union e narrowing
description: Valori che possono essere di più tipi, e come TypeScript segue i tuoi controlli per sapere quale.
sidebar:
  order: 1
---

## Cosa e perché

Un id può essere un numero o una stringa. Una taglia può essere solo `'small'`, `'medium'` o `'large'`. Un argomento può essere una stringa o una lista di stringhe. Un **tipo union** (`A | B`) dice "uno di questi".

Con una union puoi fare solo ciò che è valido per **ogni** membro. Per fare di più, controlli quale hai: TypeScript segue i tuoi `if` e restringe il tipo dentro ogni ramo. Si chiama **narrowing**, ed è ciò che rende sicure le union.

## Esempio minimo

```ts
type Id = number | string;

function formatId(id: Id): string {
  if (typeof id === 'number') {
    return `#${id.toString().padStart(4, '0')}`; // here id is a number
  }
  return id.toUpperCase(); // here id can only be a string
}

console.log(formatId(42));     // #0042
console.log(formatId('ab-7')); // AB-7
```

## Union di valori letterali

```ts
type Size = 'small' | 'medium' | 'large';

const prices: Record<Size, number> = { small: 3, medium: 4, large: 5 };

function price(size: Size): number {
  return prices[size];
}

console.log(price('medium')); // 4

// @ts-expect-error: Argument of type '"huge"' is not assignable to parameter of type 'Size'.
price('huge');
```

Una union di stringhe letterali spesso basta al posto di un enum: viene controllata, ha l'autocompletamento, e a runtime è solo una stringa.

## Modi di restringere il tipo

```ts
type Cat = { meow(): string };
type Dog = { bark(): string };

function speak(pet: Cat | Dog): string {
  return 'meow' in pet ? pet.meow() : pet.bark(); // `in` checks for a property
}

console.log(speak({ bark: () => 'Woof' })); // Woof

// A type guard: a function whose return type says what it checked.
function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

const input: unknown = ['a', 'b'];
if (isStringArray(input)) console.log(input.join('+')); // a+b
```

TypeScript capisce `typeof`, `===`, i controlli di verità, `in`, `instanceof`, `Array.isArray` e i tuoi type guard (`value is ...`).

## Errori comuni

- **Controlli di verità su numeri e stringhe.** `if (count)` è falso per `0`, e `if (text)` per `''`. Se sono valori validi, confronta con `undefined`.
- **Type guard che mentono.** `value is User` è una promessa che fai tu. Se il controllo all'interno è incompleto, TypeScript ti crede comunque.
- **`as` invece di un controllo.** `(id as string).toUpperCase()` compila e va in crash quando `id` è un numero. Restringi il tipo, invece.
- **`string` dove sono validi solo pochi valori.** `size: string` accetta `'mediun'`. Una union di letterali no.

## Esercizio

Scrivi `lengthOf(value)` per uno `string | string[] | null`: la lunghezza di una stringa, la lunghezza totale di tutte le stringhe di un array, e `0` per `null`.

<details>
<summary>Soluzione</summary>

```ts
function lengthOf(value: string | string[] | null): number {
  if (value === null) return 0;
  if (Array.isArray(value)) return value.reduce((total, item) => total + item.length, 0);
  return value.length;
}

console.log(lengthOf('hello'), lengthOf(['ab', 'c']), lengthOf(null)); // 5 3 0
```

L'ordine dei controlli conta: dopo aver escluso `null` e gli array, resta solo `string`.

</details>

## Approfondimenti

- [Discriminated union](../discriminated-unions/)
- [Tipi di base e inferenza](../../basics/basic-types/)
- [TypeScript Handbook: Narrowing (in inglese)](https://www.typescriptlang.org/docs/handbook/2/narrowing.html)
