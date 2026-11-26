---
title: Classes
description: Typed fields, access modifiers, implements, static members, and what private really means.
sidebar:
  order: 4
---

## What and why

JavaScript has classes; TypeScript adds types to them: typed fields, checked access (`private`, `protected`), and `implements` to promise that a class matches an interface.

In TypeScript you need classes less often than in Java or C#: plain objects and functions cover many cases. But when data and the behavior that protects it belong together, a class is the right tool.

## Minimal example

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

- `implements Shape`: TypeScript checks that the class has everything `Shape` requires.
- `get isSquare()`: a **getter**, read like a field (`rect.isSquare`, no parentheses).
- `static`: belongs to the class itself, not to each object (`Rectangle.square(4)`).

## private or #private?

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

`private` is checked by TypeScript only. `#pin` is part of JavaScript: no code outside the class can read it, not even at runtime. Use `#` when it really must not leak.

## Parameter properties

You will often see this shortcut in TypeScript code:

```ts nocheck
class Point {
  constructor(public x: number, public y: number) {} // declares and assigns x and y
}
```

It needs a real TypeScript compiler: Node's type stripping (`node file.ts`) cannot run it, because it is not just a type to remove but code to generate. The `erasableSyntaxOnly` option forbids it for that reason. In these lessons fields are declared and assigned explicitly.

## Common mistakes

- **A class for everything.** A class with only data and no behavior is an object type. A class with only one method is a function.
- **Deep inheritance.** `Animal → Mammal → Dog → Puppy` is hard to change. Prefer small interfaces and composition.
- **Losing `this`.** `setTimeout(account.deposit, 0)` calls `deposit` without its object, so `this` is `undefined`. Use an arrow function: `setTimeout(() => account.deposit(10), 0)`.
- **Trusting `private` for security.** It is a compile-time check. Secrets need `#` fields, or better, not being in client code at all.

## Exercise

Write a `Temperature` class that stores degrees Celsius in a `#celsius` field. Add a static `fromFahrenheit(f)` that creates one from Fahrenheit, and two getters: `celsius` and `fahrenheit`.

<details>
<summary>Solution</summary>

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

Without a setter, the temperature cannot be changed after it is created: an immutable value.

</details>

## Further reading

- [Objects and interfaces](../../basics/objects-and-interfaces/)
- [tsconfig and strict mode](../../practice/tsconfig-and-strict/): the `erasableSyntaxOnly` option
- [TypeScript Handbook: Classes](https://www.typescriptlang.org/docs/handbook/2/classes.html)
