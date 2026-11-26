---
title: Oggetti e interfacce
description: Descrivere la forma degli oggetti con interfacce e alias di tipo, campi opzionali e in sola lettura.
sidebar:
  order: 4
---

## Cosa e perché

Quasi tutti i dati sono oggetti: un utente, un ordine, una configurazione. TypeScript ti permette di descriverne la **forma** (quali campi, di quali tipi) una volta sola, darle un nome e usarla ovunque.

TypeScript controlla le forme, non i nomi: qualunque oggetto con i campi giusti va bene, da dovunque arrivi. Si chiama **tipizzazione strutturale**.

## Esempio minimo

```ts
interface User {
  readonly id: number;
  name: string;
  email?: string; // optional: may be missing
}

const ada: User = { id: 1, name: 'Ada' };
ada.name = 'Ada Lovelace';

// @ts-expect-error: Cannot assign to 'id' because it is a read-only property.
ada.id = 2;

console.log(ada.email?.toLowerCase() ?? 'no email'); // no email
console.log(ada); // { id: 2, name: 'Ada Lovelace' }
```

Guarda l'ultima riga: `id` è **cambiato** davvero. `readonly` è un controllo in fase di compilazione, come ogni tipo: TypeScript rifiuta la riga, ma se la esegui comunque JavaScript non la blocca.

## Forme, non nomi

```ts
interface Point {
  x: number;
  y: number;
}

function distance(p: Point): number {
  return Math.hypot(p.x, p.y);
}

const place = { x: 3, y: 4, label: 'home' };
console.log(distance(place)); // 5: place has x and y, the extra label is fine

// @ts-expect-error: Object literal may only specify known properties, and 'label' does not exist in type 'Point'.
distance({ x: 3, y: 4, label: 'home' });
```

Perché la seconda chiamata è un errore? Quando scrivi un oggetto **direttamente** dove è atteso un tipo, TypeScript presume che i campi in più siano errori di battitura. Quando l'oggetto arriva da una variabile, controlla solo che ci siano i campi richiesti.

## interface o type?

```ts
interface Admin extends User {
  permissions: string[];
}

type Product = { id: number; title: string; price: number };

const root: Admin = { id: 0, name: 'root', permissions: ['all'] };
const mug: Product = { id: 1, title: 'Mug', price: 8 };
console.log(root.permissions, mug.title); // [ 'all' ] Mug
```

Per le forme degli oggetti sono quasi equivalenti. Una regola semplice: `interface` per gli oggetti, `type` per tutto il resto (union, funzioni, tuple), che un'interfaccia non può esprimere.

## Errori comuni

- **Discussioni infinite su interface o type.** Scegli la regola qui sopra e vai avanti: la differenza conta di rado.
- **Campi opzionali per cose che ci sono sempre.** Ogni `?` obbliga a controlli ovunque il campo venga usato. Rendi opzionale un campo solo se può davvero mancare.
- **Pensare che `readonly` protegga i dati a runtime.** Non lo fa. Per quello serve `Object.freeze`.
- **Stupirsi dell'errore sulle "known properties".** Trova errori di battitura come `{ nmae: 'Ada' }`. Se ti servono davvero campi in più, assegna prima l'oggetto a una variabile, oppure allarga il tipo.

## Esercizio

Definisci un'interfaccia `Book` con un `isbn` in sola lettura, un `title`, un `subtitle` opzionale e una lista di `authors`. Poi scrivi `label(book)` che restituisce `Titolo: Sottotitolo — Autore1, Autore2`, oppure `Titolo — Autori` quando non c'è il sottotitolo.

<details>
<summary>Soluzione</summary>

```ts
interface Book {
  readonly isbn: string;
  title: string;
  subtitle?: string;
  authors: string[];
}

function label(book: Book): string {
  const fullTitle = book.subtitle ? `${book.title}: ${book.subtitle}` : book.title;
  return `${fullTitle} — ${book.authors.join(', ')}`;
}

console.log(label({ isbn: '1', title: 'Design Patterns', authors: ['Gamma', 'Helm', 'Johnson', 'Vlissides'] }));
// Design Patterns — Gamma, Helm, Johnson, Vlissides

console.log(label({ isbn: '2', title: 'Refactoring', subtitle: 'Improving the Design of Existing Code', authors: ['Fowler'] }));
// Refactoring: Improving the Design of Existing Code — Fowler
```

</details>

## Approfondimenti

- [Array e tuple](../arrays-and-tuples/)
- [Utility types](../../advanced/utility-types/): costruire nuovi tipi di oggetto da quelli esistenti
- [TypeScript Handbook: Object Types (in inglese)](https://www.typescriptlang.org/docs/handbook/2/objects.html)
