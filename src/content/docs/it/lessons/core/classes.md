---
title: Classi
description: Campi tipizzati, modificatori di accesso, implements, membri statici, e cosa significa davvero private.
sidebar:
  order: 4
---

## Cosa e perché

JavaScript ha le classi; TypeScript aggiunge loro i tipi: campi tipizzati, accesso controllato (`private`, `protected`), e `implements` per promettere che una classe rispetta un'interfaccia.

In TypeScript le classi servono meno spesso che in Java o C#: oggetti semplici e funzioni coprono molti casi. Ma quando i dati e il comportamento che li protegge vanno insieme, una classe è lo strumento giusto.

## Esempio minimo

```ts
interface Shape {
  area(): number;
}

class Rectangle implements Shape {
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  area() {
    return this.width * this.height;
  }

  get isSquare() {
    return this.width === this.height;
  }

  static square(side: number) {
    return new Rectangle(side, side);
  }
}

const rect = new Rectangle(2, 3);
console.log(rect.area(), rect.isSquare);   // 6 false
console.log(Rectangle.square(4).isSquare); // true
```

- `implements Shape`: TypeScript controlla che la classe abbia tutto ciò che `Shape` richiede.
- `get isSquare()`: un **getter**, si legge come un campo (`rect.isSquare`, senza parentesi).
- `static`: appartiene alla classe stessa, non a ogni oggetto (`Rectangle.square(4)`).

## private o #private?

```ts
class Account {
  private balance = 0; // TypeScript check: hidden from your code, still there at runtime
  #pin: string;        // JavaScript private field: truly hidden at runtime

  constructor(pin: string) {
    this.#pin = pin;
  }

  deposit(amount: number) {
    if (amount <= 0) throw new Error('Amount must be positive');
    this.balance += amount;
  }

  checkPin(pin: string) {
    return pin === this.#pin;
  }

  get current() {
    return this.balance;
  }
}

const account = new Account('1234');
account.deposit(50);
console.log(account.current, account.checkPin('0000')); // 50 false

// @ts-expect-error: Property 'balance' is private and only accessible within class 'Account'.
console.log(account.balance); // 50: "private" does not exist at runtime
```

`private` lo controlla solo TypeScript. `#pin` fa parte di JavaScript: nessun codice fuori dalla classe può leggerlo, nemmeno a runtime. Usa `#` quando un dato non deve proprio uscire.

## Parameter properties

Nel codice TypeScript vedrai spesso questa scorciatoia:

```ts nocheck
class Point {
  constructor(public x: number, public y: number) {} // declares and assigns x and y
}
```

Ha bisogno di un vero compilatore TypeScript: il type stripping di Node (`node file.ts`) non può eseguirla, perché non è solo un tipo da togliere ma codice da generare. L'opzione `erasableSyntaxOnly` la vieta proprio per questo. In queste lezioni i campi vengono dichiarati e assegnati in modo esplicito.

## Errori comuni

- **Una classe per tutto.** Una classe con soli dati e nessun comportamento è un tipo oggetto. Una classe con un solo metodo è una funzione.
- **Ereditarietà profonda.** `Animal → Mammal → Dog → Puppy` è difficile da modificare. Meglio interfacce piccole e composizione.
- **Perdere `this`.** `setTimeout(account.deposit, 0)` chiama `deposit` senza il suo oggetto, quindi `this` è `undefined`. Usa una arrow function: `setTimeout(() => account.deposit(10), 0)`.
- **Affidarsi a `private` per la sicurezza.** È un controllo in fase di compilazione. I segreti hanno bisogno dei campi `#`, o meglio ancora di non stare nel codice che gira nel browser.

## Esercizio

Scrivi una classe `Temperature` che salva i gradi Celsius in un campo `#celsius`. Aggiungi un metodo statico `fromFahrenheit(f)` che ne crea una partendo dai Fahrenheit, e due getter: `celsius` e `fahrenheit`.

<details>
<summary>Soluzione</summary>

```ts
class Temperature {
  #celsius: number;

  constructor(celsius: number) {
    this.#celsius = celsius;
  }

  static fromFahrenheit(f: number): Temperature {
    return new Temperature(((f - 32) * 5) / 9);
  }

  get celsius() {
    return this.#celsius;
  }

  get fahrenheit() {
    return (this.#celsius * 9) / 5 + 32;
  }
}

const fever = Temperature.fromFahrenheit(100.4);
console.log(fever.celsius.toFixed(1), new Temperature(100).fahrenheit); // 38.0 212
```

Senza un setter, la temperatura non si può cambiare dopo la creazione: è un valore immutabile.

</details>

## Approfondimenti

- [Oggetti e interfacce](../../basics/objects-and-interfaces/)
- [tsconfig e strict mode](../../practice/tsconfig-and-strict/): l'opzione `erasableSyntaxOnly`
- [TypeScript Handbook: Classes (in inglese)](https://www.typescriptlang.org/docs/handbook/2/classes.html)
