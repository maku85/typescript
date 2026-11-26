---
title: Tipizzare i dati esterni
description: I tipi non controllano i dati che arrivano da fuori. Validali al confine e ottieni valori tipizzati.
sidebar:
  order: 2
---

## Cosa e perché

TypeScript controlla **il tuo codice**. Non può controllare i dati che arrivano mentre il programma gira: un file JSON, un form, la risposta di un'API. `JSON.parse` restituisce `any`, e anche `response.json()`. Se scrivi `as User`, TypeScript ti crede, qualunque cosa contengano davvero i dati.

La soluzione è **validare al confine**: la prima volta che un dato esterno entra nel programma, controllalo con vero codice a runtime, e solo dopo dagli un tipo. Da lì in poi, i tipi sono veri.

## Il problema

```ts
type User = { name: string; age: number };

const user = JSON.parse('{"name": "Ada"}') as User; // compiles: `as` trusts you
console.log(user.age + 1); // NaN: age was never there
```

## Esempio minimo

```ts
type User = { name: string; age: number };

function parseUser(data: unknown): User {
  if (typeof data !== 'object' || data === null) throw new Error('User must be an object');
  const { name, age } = data as Record<string, unknown>;
  if (typeof name !== 'string' || name === '') throw new Error('name must be a non-empty string');
  if (typeof age !== 'number' || !Number.isInteger(age)) throw new Error('age must be an integer');
  return { name, age };
}

for (const json of ['{"name": "Ada", "age": 36}', '{"name": "Ada"}', '[1, 2]']) {
  try {
    const user = parseUser(JSON.parse(json));
    console.log(`${user.name} is ${user.age}`);
  } catch (error) {
    console.log(`Invalid: ${(error as Error).message}`);
  }
}
// Ada is 36
// Invalid: age must be an integer
// Invalid: name must be a non-empty string
```

`parseUser` riceve `unknown` (potrebbe essere qualunque cosa) e restituisce `User` solo dopo aver controllato ogni campo. Restituisce un oggetto **nuovo** con i soli campi conosciuti: i dati in più che arrivano da fuori non passano. Spesso lo si riassume con "parse, don't validate".

## Con una libreria

Scrivere i validatori a mano diventa lungo. Librerie come [Zod](https://zod.dev) e [Valibot](https://valibot.dev) ti permettono di descrivere la forma una volta sola, e ti danno sia il controllo a runtime sia il tipo:

```ts nocheck
import { z } from 'zod';

const User = z.object({ name: z.string().min(1), age: z.number().int() });
type User = z.infer<typeof User>; // { name: string; age: number }, derived from the schema

const response = await fetch('/api/user');
const user = User.parse(await response.json()); // throws with a clear message if the data is wrong
```

## Errori comuni

- **`as` sui dati esterni.** È il modo più comune in assoluto di riportare i bug che TypeScript dovrebbe evitare.
- **"È la nostra API, va bene così."** Le API cambiano, vengono pubblicate in momenti diversi, e restituiscono pagine d'errore invece di JSON. Valida comunque.
- **Validare in profondità nel codice.** Controlla una volta, dove i dati entrano. Il codice dopo quel punto può fidarsi dei tipi.
- **Messaggi d'errore inutili.** "Dati non validi" non aiuta nessuno. Di' quale campo è sbagliato e perché.

## Esercizio

Scrivi `parseProduct(data: unknown): Product` per `type Product = { title: string; price: number; tags: string[] }`, dove il prezzo non deve essere negativo e ogni tag deve essere una stringa. Provala con un prodotto valido e con uno dal prezzo negativo.

<details>
<summary>Soluzione</summary>

```ts
type Product = { title: string; price: number; tags: string[] };

function parseProduct(data: unknown): Product {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new Error('Product must be an object');
  const { title, price, tags } = data as Record<string, unknown>;
  if (typeof title !== 'string') throw new Error('title must be a string');
  if (typeof price !== 'number' || price < 0) throw new Error('price must be a number >= 0');
  if (!Array.isArray(tags) || !tags.every((tag) => typeof tag === 'string')) {
    throw new Error('tags must be a list of strings');
  }
  return { title, price, tags };
}

console.log(parseProduct({ title: 'Mug', price: 8, tags: ['kitchen'] })); // { title: 'Mug', price: 8, tags: [ 'kitchen' ] }

try {
  parseProduct({ title: 'Mug', price: -1, tags: [] });
} catch (error) {
  console.log((error as Error).message); // price must be a number >= 0
}
```

In un'applicazione vera, la funzione spesso restituirebbe un [Result](https://maku85.github.io/design-patterns/it/lessons/beyond-gof/result-type/) invece di lanciare un'eccezione, così chi chiama è obbligato a gestire i dati non validi.

</details>

## Approfondimenti

- [tsconfig e strict mode](../tsconfig-and-strict/)
- [Tipi di base e inferenza](../../basics/basic-types/): `unknown` e `any`
- [Documentazione di Zod (in inglese)](https://zod.dev)
