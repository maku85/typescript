---
title: tsconfig e strict mode
description: Configurare un progetto TypeScript, e perché la strict mode non è facoltativa.
sidebar:
  order: 1
---

## Cosa e perché

In un progetto vero non passi le opzioni a `tsc` ogni volta: le scrivi una volta in un `tsconfig.json` nella cartella principale. Dice quali file controllare e **con quanto rigore**.

L'opzione più importante è `strict`. Senza, TypeScript lascia passare proprio i bug che più vorresti trovare, come usare un valore che può essere `undefined`.

## Esempio minimo

```ts
function findUser(id: number): { name: string } | undefined {
  return id === 1 ? { name: 'Ada' } : undefined;
}

const found = findUser(2);

try {
  // @ts-expect-error: 'found' is possibly 'undefined'.
  console.log(found.name);
} catch (error) {
  console.log((error as Error).message); // Cannot read properties of undefined (reading 'name')
}

console.log(found?.name ?? 'not found'); // not found
```

Quell'errore esiste solo con la strict mode (`strictNullChecks`, per la precisione). Senza, TypeScript accetta `found.name`, e il codice va in crash a runtime.

## Un tsconfig per Node

Un buon punto di partenza per un progetto che esegue file `.ts` con Node:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "allowImportingTsExtensions": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

| Opzione | Cosa fa |
|---|---|
| `strict` | attiva tutta la famiglia dei controlli rigorosi (`noImplicitAny`, `strictNullChecks` e altri) |
| `noUncheckedIndexedAccess` | `list[0]` ha tipo `T \| undefined`, perché l'elemento potrebbe non esistere |
| `erasableSyntaxOnly` | vieta la sintassi che Node non può semplicemente togliere (enum, parameter properties) |
| `verbatimModuleSyntax` | import ed export si scrivono esattamente come verranno eseguiti |
| `allowImportingTsExtensions` | permette `import { x } from './x.ts'`, che Node richiede |
| `noEmit` | controlla soltanto: i file `.ts` li esegue Node, `tsc` non produce JavaScript |
| `skipLibCheck` | non ricontrolla i file di tipi delle dipendenze (più veloce) |

Con `"module": "nodenext"`, il `package.json` deve contenere `"type": "module"`, altrimenti TypeScript tratta i file come vecchi moduli CommonJS e rifiuta `import`.

Poi `npx tsc` (senza nomi di file) controlla l'intero progetto. `npx tsc --init` crea un `tsconfig.json` con le opzioni consigliate e un commento per ognuna: le versioni recenti attivano già `strict`.

## Errori comuni

- **Spegnere `strict` per far sparire gli errori.** Gli errori sono bug veri. Su un vecchio progetto JavaScript, attiva strict e correggi un file alla volta.
- **`// @ts-ignore` ovunque.** Nasconde qualunque errore sulla riga successiva, anche quelli futuri. Se proprio devi, usa `// @ts-expect-error` con una motivazione: fallisce quando l'errore non c'è più.
- **Impostazioni diverse nell'editor e in CI.** Entrambi devono usare lo stesso `tsconfig.json`, altrimenti il codice che passa in locale fallisce in CI.
- **Pensare che `skipLibCheck` nasconda i tuoi errori.** Salta solo i file `.d.ts`. Il tuo codice viene controllato comunque.

## Esercizio

Questa funzione compila senza strict mode, e va in crash quando viene chiamata senza nome:

```ts nocheck
function initials(fullName?: string): string {
  return fullName.split(' ').map((part) => part[0]).join('');
}
```

Falla compilare con `strict` attivo, restituendo `?` quando non c'è il nome, e le iniziali in maiuscolo negli altri casi.

<details>
<summary>Soluzione</summary>

```ts
function initials(fullName?: string): string {
  if (!fullName) return '?';
  return fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

console.log(initials('ada lovelace'), initials()); // AL ?
```

`if (!fullName)` copre anche la stringa vuota, che altrimenti restituirebbe `''`.

</details>

## Approfondimenti

- [Perché TypeScript](../../basics/why-typescript/)
- [Tipizzare i dati esterni](../typing-external-data/)
- [TSConfig Reference (in inglese)](https://www.typescriptlang.org/tsconfig/)
