---
title: Funzioni
description: Tipizzare parametri e valori restituiti, parametri opzionali e predefiniti, e funzioni come valori.
sidebar:
  order: 3
---

## Cosa e perché

Le funzioni sono il punto in cui i tipi aiutano di più: sono il contratto tra il codice che chiama e quello chiamato. Se i parametri sono tipizzati, ogni chiamata viene controllata e l'editor mostra cosa passare.

TypeScript **non può dedurre i tipi dei parametri** guardando dentro la funzione: devi scriverli tu. I tipi restituiti invece sa dedurli, ma scriverli sulle funzioni importanti fa comparire gli errori nel punto giusto.

## Esempio minimo

```ts
function greet(name: string, greeting = 'Hello'): string {
  return `${greeting}, ${name}!`;
}

function sum(...numbers: number[]): number {
  return numbers.reduce((total, n) => total + n, 0);
}

function log(message: string, level?: 'info' | 'error'): void {
  console.log(`[${level ?? 'info'}] ${message}`);
}

console.log(greet('Ada'));       // Hello, Ada!
console.log(greet('Ada', 'Hi')); // Hi, Ada!
console.log(sum(1, 2, 3));       // 6
log('Server started');           // [info] Server started
log('Disk full', 'error');       // [error] Disk full
```

- `greeting = 'Hello'` è un valore **predefinito**: il tipo `string` viene dedotto da lì.
- `...numbers: number[]` raccoglie in un array un numero qualsiasi di argomenti.
- `level?` è **opzionale**: dentro la funzione il suo tipo è `'info' | 'error' | undefined`.
- `void` significa "non restituisce niente di utile".

## Funzioni come valori

Una funzione si può salvare in una variabile o passare a un'altra funzione. Il suo tipo descrive parametri e risultato:

```ts
type Formatter = (value: number) => string;

const euro: Formatter = (value) => `€${value.toFixed(2)}`; // value is inferred as number

function formatAll(values: number[], format: Formatter): string[] {
  return values.map(format);
}

console.log(formatAll([1, 2.5], euro)); // [ '€1.00', '€2.50' ]
```

Quando una funzione viene assegnata a una variabile tipizzata o passata come argomento, TypeScript deduce i tipi dei suoi parametri dal contesto: `euro` non ha bisogno di `value: number`.

## Errori comuni

- **Parametri senza tipo.** In strict mode, `function f(x)` è un errore ("implicitly has an 'any' type"). Ed è un bene: scrivi il tipo.
- **Opzionale prima di obbligatorio.** `function f(a?: string, b: number)` non è permesso. I parametri opzionali vanno in fondo.
- **`Function` come tipo.** Accetta qualunque funzione e non controlla niente dei suoi parametri. Scrivi la firma vera: `(value: number) => string`.
- **Un flag booleano che cambia tutto.** `save(data, true)` è difficile da leggere. Due funzioni, o un oggetto di opzioni `{ overwrite: true }`, sono più chiari.

## Esercizio

Un prezzo passa attraverso una lista di regole, ognuna una funzione da prezzo a prezzo. Scrivi il tipo `PriceRule`, due regole (`tenPercentOff` e `minusFive`), e `applyRules(price, rules)` che le applica in ordine.

<details>
<summary>Soluzione</summary>

```ts
type PriceRule = (price: number) => number;

const tenPercentOff: PriceRule = (price) => price * 0.9;
const minusFive: PriceRule = (price) => price - 5;

function applyRules(price: number, rules: PriceRule[]): number {
  return rules.reduce((current, rule) => rule(current), price);
}

console.log(applyRules(100, [tenPercentOff, minusFive])); // 85
console.log(applyRules(100, []));                         // 100
```

Ogni regola è un piccolo [Strategy](https://maku85.github.io/design-patterns/it/lessons/behavioral/strategy/): la stessa idea delle lezioni sui Design Pattern.

</details>

## Approfondimenti

- [Tipi di base e inferenza](../basic-types/)
- [Oggetti e interfacce](../objects-and-interfaces/)
- [TypeScript Handbook: More on Functions (in inglese)](https://www.typescriptlang.org/docs/handbook/2/functions.html)
