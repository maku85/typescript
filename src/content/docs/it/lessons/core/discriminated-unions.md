---
title: Discriminated union
description: Modellare dati che possono trovarsi in uno di più stati, così che gli stati impossibili non si possano scrivere.
sidebar:
  order: 2
---

## Cosa e perché

Una richiesta può essere in caricamento, completata con dei dati, o fallita con un messaggio. Un modo comune di scriverla è un solo oggetto con campi opzionali, ma così si possono scrivere assurdità: in caricamento **e** fallita, oppure completata senza dati.

Una **discriminated union** è una union di tipi oggetto che condividono un campo con un valore letterale diverso (il *discriminante*, spesso `kind`, `type` o `status`). Controllare quel campo dice a TypeScript quale variante hai, e quali campi esistono.

È uno degli strumenti più utili di TypeScript, e la base di molti [design pattern](https://maku85.github.io/design-patterns/it/lessons/structural/composite/) nella loro forma TypeScript.

## Il problema

```ts
type RequestState = {
  loading: boolean;
  data?: string[];
  error?: string;
};
// { loading: true, error: 'timeout', data: [] } is allowed, and means nothing
```

## Esempio minimo

```ts
type RequestState =
  | { status: 'loading' }
  | { status: 'success'; data: string[] }
  | { status: 'error'; message: string };

function render(state: RequestState): string {
  switch (state.status) {
    case 'loading':
      return 'Loading...';
    case 'success':
      return `Loaded ${state.data.length} items`; // data exists only here
    case 'error':
      return `Error: ${state.message}`;
  }
}

console.log(render({ status: 'loading' }));                   // Loading...
console.log(render({ status: 'success', data: ['a', 'b'] })); // Loaded 2 items
console.log(render({ status: 'error', message: 'timeout' })); // Error: timeout

// @ts-expect-error: Object literal may only specify known properties, and 'data' does not exist in type '{ status: "loading"; }'.
render({ status: 'loading', data: [] });
```

Ogni stato porta esattamente i dati che gli servono. Le combinazioni assurde non si possono scrivere.

## Esaustività: non dimenticare mai un caso

```ts
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

function icon(state: RequestState): string {
  switch (state.status) {
    case 'loading':
      return '⏳';
    case 'success':
      return '✅';
    case 'error':
      return '❌';
    default:
      return assertNever(state); // if a new status is added and not handled, this line stops compiling
  }
}

console.log(icon({ status: 'error', message: 'timeout' })); // ❌
```

`never` è il tipo che non ha valori. Dopo aver gestito tutti i casi non resta niente, quindi `state` è `never`. Aggiungi `{ status: 'cancelled' }` alla union e `assertNever(state)` diventa un errore, che ti porta a ogni `switch` da aggiornare.

## Errori comuni

- **Campi opzionali invece di varianti.** `data?` ed `error?` nello stesso oggetto permettono che ci siano entrambi o nessuno. Dividili in varianti.
- **Un discriminante che è solo `string`.** `status: string` non si può restringere. Deve essere un letterale in ogni variante (`'loading'`, `'success'`...).
- **Nessun controllo di esaustività.** Senza `assertNever` (o un tipo restituito dichiarato), un caso dimenticato restituisce `undefined` senza avvisare.

## Esercizio

Modella tre metodi di pagamento: una carta (con le ultime 4 cifre), PayPal (con un'email) e un bonifico (con un IBAN). Scrivi `describePayment(payment)` che restituisce una breve descrizione per ognuno, mostrando solo i primi 4 caratteri dell'IBAN.

<details>
<summary>Soluzione</summary>

```ts
type Payment =
  | { method: 'card'; last4: string }
  | { method: 'paypal'; email: string }
  | { method: 'bank'; iban: string };

function describePayment(payment: Payment): string {
  switch (payment.method) {
    case 'card':
      return `Card ending in ${payment.last4}`;
    case 'paypal':
      return `PayPal (${payment.email})`;
    case 'bank':
      return `Bank transfer to ${payment.iban.slice(0, 4)}…`;
  }
}

console.log(describePayment({ method: 'card', last4: '4242' }));                    // Card ending in 4242
console.log(describePayment({ method: 'bank', iban: 'IT60X0542811101000000123456' })); // Bank transfer to IT60…
```

</details>

## Approfondimenti

- [Union e narrowing](../unions-and-narrowing/)
- [Design Pattern: State](https://maku85.github.io/design-patterns/it/lessons/behavioral/state/) e [Interpreter](https://maku85.github.io/design-patterns/it/lessons/behavioral/interpreter/)
- [TypeScript Handbook: Discriminated unions (in inglese)](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
