---
title: Perché TypeScript
description: Cosa aggiunge TypeScript a JavaScript, cosa controlla e cosa non fa.
sidebar:
  order: 1
---

## Cosa e perché

In JavaScript molti bug li scopri solo quando il codice gira: una funzione riceve una stringa invece di un numero, un oggetto non ha il campo `email`, un valore è `undefined`. A volte li scopri in produzione.

TypeScript ti permette di scrivere **che tipo di valore** è ogni variabile, parametro e valore restituito. Un controllore legge il codice e segnala le incongruenze **prima** che giri. Il tuo editor usa le stesse informazioni per l'autocompletamento e per mostrare gli errori mentre scrivi.

Due cose da tenere a mente fin dall'inizio:

- **I tipi vengono rimossi prima che il codice giri.** Quello che gira è JavaScript normale: i tipi non costano niente a runtime, e a runtime non esistono nemmeno.
- **Il controllo è un passaggio separato.** Eseguire un file `.ts` con Node non controlla i tipi. Lo fa l'editor, oppure `tsc` (il compilatore di TypeScript).

## Esempio minimo

```ts
function totalPrice(price: number, quantity: number): number {
  return price * quantity;
}

console.log(totalPrice(10, 3)); // 30

// @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
console.log(totalPrice('10', 3)); // 30: JavaScript converts '10' here, so the bug stays hidden
```

`price: number` è un'**annotazione di tipo**: dice che `price` deve essere un numero. La seconda chiamata è un bug: funziona per fortuna, perché `*` converte la stringa. Con `+` al posto di `*` restituirebbe `'103'`.

:::note[Come leggere queste lezioni]
`// @ts-expect-error` segna una riga che TypeScript rifiuta, seguita dal messaggio d'errore che vedresti. È un vero commento di TypeScript: se la riga fosse corretta, TypeScript segnalerebbe come errore il commento stesso. Tutti gli esempi di queste lezioni sono controllati così.
:::

## Controllare davvero

```ts
function formatPrice(amount: number, currency: string): string {
  return `${amount.toFixed(2)} ${currency}`;
}

console.log(formatPrice(9.5, 'EUR')); // 9.50 EUR

try {
  // @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
  formatPrice('9.5', 'EUR');
} catch (error) {
  console.log((error as Error).message); // amount.toFixed is not a function
}
```

Senza TypeScript, questo errore diventa un crash a runtime. Con TypeScript, il tuo editor lo sottolinea mentre scrivi.

Per controllare un file dal terminale:

```sh
npx tsc --noEmit --strict file.ts
```

`--noEmit` significa "controlla soltanto, non produrre file JavaScript". `--strict` attiva tutti i controlli importanti: usalo sempre (approfondimento in [tsconfig e strict mode](../../practice/tsconfig-and-strict/)).

## Errori comuni

- **Pensare che i tipi esistano a runtime.** Non esistono. I dati che arrivano da fuori (JSON, form, API) TypeScript non li controlla: vedi [Tipizzare i dati esterni](../../practice/typing-external-data/).
- **`any` ovunque.** `any` spegne il controllo su quel valore. È una via d'uscita, non un tipo.
- **Combattere il controllore con `as`.** `value as User` dice a TypeScript "fidati". Se ti sbagli, il bug torna.
- **Eseguire senza controllare.** `node file.ts` esegue anche codice con errori di tipo. Tieni sempre di mezzo l'editor o `tsc`.

## Esercizio

Aggiungi i tipi a questa funzione JavaScript, in modo che TypeScript rifiuti `percent('50', 200)`:

```js
function percent(part, total) {
  return Math.round((part / total) * 100);
}
```

<details>
<summary>Soluzione</summary>

```ts
function percent(part: number, total: number): number {
  return Math.round((part / total) * 100);
}

console.log(percent(50, 200)); // 25

// @ts-expect-error: Argument of type 'string' is not assignable to parameter of type 'number'.
percent('50', 200);
```

Il tipo restituito `: number` qui è facoltativo (TypeScript sa ricavarlo), ma scriverlo documenta la funzione e trova gli errori al suo interno.

</details>

## Approfondimenti

- [Tipi di base e inferenza](../basic-types/)
- [TypeScript Handbook: The Basics (in inglese)](https://www.typescriptlang.org/docs/handbook/2/basic-types.html)
