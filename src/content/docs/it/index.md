---
title: TypeScript
description: TypeScript dalle basi alle funzionalità del sistema dei tipi usate nei progetti reali.
---

TypeScript è JavaScript con i tipi. Descrivi la forma dei tuoi dati, e TypeScript controlla il codice **prima** che venga eseguito: argomenti sbagliati, campi mancanti, valori che potrebbero essere `undefined`. Poi i tipi vengono rimossi, e quello che gira è JavaScript normale.

**A chi è rivolto:** a chi conosce le basi di JavaScript (variabili, funzioni, oggetti, array) e vuole scriverlo con i tipi. Se non hai mai scritto JavaScript, comincia da lì.

**Come eseguire gli esempi:** le versioni recenti di Node (dalla 22.18 in poi) eseguono direttamente i file `.ts`: `node file.ts`. Node rimuove i tipi **senza controllarli**: per controllarli, esegui `npx tsc --noEmit --strict file.ts`, oppure usa un editor come VS Code, che li controlla mentre scrivi.

Il codice degli esempi è in inglese, come nella maggior parte dei progetti reali: le spiegazioni sono in italiano.

| Gruppo | Lezioni |
|---|---|
| **Basi** | [Perché TypeScript](lessons/basics/why-typescript/), [Tipi di base e inferenza](lessons/basics/basic-types/), [Funzioni](lessons/basics/functions/), [Oggetti e interfacce](lessons/basics/objects-and-interfaces/), [Array e tuple](lessons/basics/arrays-and-tuples/) |
| **Il cuore del linguaggio** | [Union e narrowing](lessons/core/unions-and-narrowing/), [Discriminated union](lessons/core/discriminated-unions/), [Generics](lessons/core/generics/), [Classi](lessons/core/classes/) |
| **Tipi avanzati** | [Utility types](lessons/advanced/utility-types/), [keyof, typeof e mapped types](lessons/advanced/keyof-and-mapped-types/), [satisfies e as const](lessons/advanced/satisfies-and-as-const/) |
| **In pratica** | [tsconfig e strict mode](lessons/practice/tsconfig-and-strict/), [Tipizzare i dati esterni](lessons/practice/typing-external-data/) |

Quando hai finito, le lezioni di [Design Pattern](https://maku85.github.io/design-patterns/it/) usano tutto quello che hai imparato qui.

Comincia da [Perché TypeScript](lessons/basics/why-typescript/).
