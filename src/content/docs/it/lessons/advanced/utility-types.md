---
title: Utility types
description: Costruire nuovi tipi da quelli esistenti con Partial, Pick, Omit, Record, ReturnType e simili.
sidebar:
  order: 1
---

## Cosa e perché

Hai un tipo `User`. Un form di modifica ha bisogno di "tutti i campi opzionali, tranne l'id, che non può cambiare". Un profilo pubblico ha bisogno di "solo id e nome". Scrivere questi tipi a mano significa tenere allineate tre copie.

Gli **utility types** sono tipi generici che arrivano con TypeScript e **ricavano** nuovi tipi da quelli esistenti. Cambi `User`, e ogni tipo derivato lo segue.

## Esempio minimo

```ts
interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'member';
}

type UserUpdate = Partial<Omit<User, 'id'>>; // every field optional, and no id
type PublicUser = Pick<User, 'id' | 'name'>;
type UsersByRole = Record<User['role'], PublicUser[]>;

function updateUser(user: User, changes: UserUpdate): User {
  return { ...user, ...changes };
}

const ada: User = { id: 1, name: 'Ada', email: 'ada@example.com', role: 'admin' };
console.log(updateUser(ada, { email: 'ada@lovelace.dev' }).email); // ada@lovelace.dev

// @ts-expect-error: Object literal may only specify known properties, and 'id' does not exist in type 'Partial<Omit<User, "id">>'.
updateUser(ada, { id: 2 });

const byRole: UsersByRole = { admin: [{ id: 1, name: 'Ada' }], member: [] };
console.log(byRole.admin.length, byRole.member.length); // 1 0
```

| Utility | Risultato |
|---|---|
| `Partial<T>` | tutti i campi opzionali |
| `Required<T>` | tutti i campi obbligatori |
| `Readonly<T>` | tutti i campi in sola lettura |
| `Pick<T, K>` | solo i campi `K` |
| `Omit<T, K>` | tutti i campi tranne `K` |
| `Record<K, V>` | un oggetto con chiavi `K` e valori `V` |

## Tipi ricavati dalle funzioni

```ts
function createSession(userId: number, ttlMinutes = 30) {
  return { userId, expiresAt: Date.now() + ttlMinutes * 60_000 };
}

type Session = ReturnType<typeof createSession>;     // { userId: number; expiresAt: number }
type SessionArgs = Parameters<typeof createSession>; // [userId: number, ttlMinutes?: number]

const args: SessionArgs = [7];
const session: Session = createSession(...args);
console.log(session.userId); // 7
```

`typeof createSession` è il tipo della funzione; `ReturnType` ne estrae il valore restituito. Quando la funzione cambia, `Session` cambia con lei. `Awaited<T>` fa lo stesso con le promise: `Awaited<Promise<string>>` è `string`.

## Errori comuni

- **`Omit` non controlla le chiavi.** `Omit<User, 'emial'>` (errore di battitura) compila e non toglie niente. `Pick` invece le controlla.
- **`Partial` permette un oggetto vuoto.** `updateUser(ada, {})` è valido. Se serve almeno un campo, ti serve un tipo più rigido o un controllo a runtime.
- **`Partial` è superficiale.** Gli oggetti annidati mantengono i loro campi obbligatori. Non esiste un "deep partial" integrato.
- **Copiare i tipi a mano.** Se due tipi devono combaciare sempre, ricava l'uno dall'altro.

## Esercizio

Dato questo tipo:

```ts
interface Product {
  id: number;
  title: string;
  price: number;
  stock: number;
}
```

Definisci `NewProduct` (tutto tranne `id`) e `ProductPreview` (solo `id`, `title` e `price`, in sola lettura). Poi scrivi `createProduct(input: NewProduct): Product` che assegna gli id 1, 2, 3... e usa il suo risultato come `ProductPreview`.

<details>
<summary>Soluzione</summary>

```ts
type NewProduct = Omit<Product, 'id'>;
type ProductPreview = Readonly<Pick<Product, 'id' | 'title' | 'price'>>;

let nextId = 1;

function createProduct(input: NewProduct): Product {
  return { id: nextId++, ...input };
}

const mug = createProduct({ title: 'Mug', price: 8, stock: 20 });
const preview: ProductPreview = mug; // a Product has every field a preview needs
console.log(preview); // { id: 1, title: 'Mug', price: 8, stock: 20 }
```

`preview` è lo stesso oggetto: il campo in più `stock` a runtime c'è ancora. Il tipo limita solo ciò che il tuo codice può **usare** attraverso `preview`.

</details>

## Approfondimenti

- [keyof, typeof e mapped types](../keyof-and-mapped-types/): come sono costruiti questi utility types
- [Generics](../../core/generics/)
- [TypeScript Handbook: Utility Types (in inglese)](https://www.typescriptlang.org/docs/handbook/utility-types.html)
