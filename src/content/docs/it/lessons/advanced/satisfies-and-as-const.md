---
title: satisfies e as const
description: Mantenere i tipi più precisi per le costanti, e controllarli senza perdere quella precisione.
sidebar:
  order: 3
---

## Cosa e perché

Quando scrivi una costante, TypeScript deduce un tipo piuttosto largo: `['admin', 'editor']` diventa `string[]`. Spesso invece vuoi i valori esatti, per ricavarne un tipo union.

- `as const` chiede il tipo **più stretto**: valori esatti, in sola lettura.
- `satisfies Tipo` **controlla** che un valore rispetti un tipo, ma mantiene il tipo preciso dedotto, invece di sostituirlo con quello più largo come fa un'annotazione.

Insieme sostituiscono molti enum e molti tipi scritti a mano.

## as const

```ts
const roles = ['admin', 'editor', 'viewer'] as const;
type Role = (typeof roles)[number]; // 'admin' | 'editor' | 'viewer'

function isRole(value: string): value is Role {
  return (roles as readonly string[]).includes(value);
}

console.log(isRole('editor'), isRole('owner')); // true false
```

Senza `as const`, `roles` sarebbe `string[]` e `Role` sarebbe solo `string`. Con `as const`, la lista dei valori esiste una volta sola, a runtime, e il tipo viene ricavato da lì.

## satisfies

```ts
type Color = string | [r: number, g: number, b: number];

const palette = {
  primary: [79, 70, 229],
  background: '#ffffff',
} satisfies Record<string, Color>;

console.log(palette.primary[0]);               // 79: TypeScript still knows primary is a tuple
console.log(palette.background.toUpperCase()); // #FFFFFF: and that background is a string

const annotated: Record<string, Color> = { background: '#ffffff' };

// @ts-expect-error: Property 'toUpperCase' does not exist on type 'Color'.
annotated.background.toUpperCase();
```

Con l'annotazione, ogni valore è solo un `Color`, e dovresti controllare ogni volta di che tipo è. Con `satisfies`, i valori vengono controllati **e** mantengono i loro tipi esatti.

## as non è satisfies

```ts
type Point = { x: number; y: number };

const p1 = { x: 1 } as Point; // compiles: `as` trusts you
console.log(p1.y);            // undefined

// @ts-expect-error: Property 'y' is missing in type '{ x: number; }' but required in type 'Point'.
const p2 = { x: 1 } satisfies Point;
```

`as` (una type assertion) **scavalca** il controllore. `satisfies` **chiede** al controllore. Nel dubbio, usa `satisfies`.

## Errori comuni

- **`as` per zittire un errore.** L'errore ti stava dicendo qualcosa. `as` lo nasconde fino al runtime.
- **`as const` su dati che modificherai.** Tutto diventa in sola lettura. Usalo per le costanti, non per lo stato.
- **Enum per abitudine.** Gli `enum` di TypeScript generano codice JavaScript, quindi il type stripping di Node non può eseguirli (vedi [Classi](../../core/classes/), parameter properties). Una union di letterali, o un oggetto `as const`, fa lo stesso lavoro con JavaScript normale. È l'esercizio.

## Esercizio

Riscrivi questo enum come un oggetto `as const` più un tipo con lo stesso nome, e scrivi `label(status)` che restituisce `Live` per published e `Not live yet` negli altri casi:

```ts nocheck
enum Status {
  Draft = 'draft',
  Published = 'published',
}
```

<details>
<summary>Soluzione</summary>

```ts
const Status = { Draft: 'draft', Published: 'published' } as const;
type Status = (typeof Status)[keyof typeof Status]; // 'draft' | 'published'

function label(status: Status): string {
  return status === Status.Published ? 'Live' : 'Not live yet';
}

console.log(label(Status.Draft), label('published')); // Not live yet Live
```

`Status.Draft` funziona come il membro dell'enum, e anche le stringhe semplici come `'published'` sono accettate, perché il tipo è solo una union di stringhe.

</details>

## Approfondimenti

- [keyof, typeof e mapped types](../keyof-and-mapped-types/)
- [Union e narrowing](../../core/unions-and-narrowing/)
- [Note di rilascio di TypeScript 4.9: satisfies (in inglese)](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)
