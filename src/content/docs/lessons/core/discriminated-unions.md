---
title: Discriminated unions
description: Model data that can be in one of several states, so that impossible states cannot be written.
sidebar:
  order: 2
---

## What and why

A request can be loading, done with data, or failed with a message. A common way to write it is one object with optional fields, but that allows nonsense: loading **and** failed, or done without data.

A **discriminated union** is a union of object types that share one field with a different literal value (the *discriminant*, often `kind`, `type` or `status`). Checking that field tells TypeScript which variant you have, and which fields exist.

It is one of the most useful tools in TypeScript, and the base of many [design patterns](https://maku85.github.io/design-patterns/lessons/structural/composite/) in their TypeScript form.

## The problem

```ts
type RequestState = {
  loading: boolean;
  data?: string[];
  error?: string;
};
// { loading: true, error: 'timeout', data: [] } is allowed, and means nothing
```

## Minimal example

```ts
type RequestState =
  | { status: 'loading' }
  | { status: 'success'; data: string[] }
  | { status: 'error'; message: string };

function render(state: RequestState): string {
  switch (state.status) {
    case 'loading':
      return 'Loading...';
    case 'success':
      return `Loaded ${state.data.length} items`; // data exists only here
    case 'error':
      return `Error: ${state.message}`;
  }
}

console.log(render({ status: 'loading' }));                   // Loading...
console.log(render({ status: 'success', data: ['a', 'b'] })); // Loaded 2 items
console.log(render({ status: 'error', message: 'timeout' })); // Error: timeout

// @ts-expect-error: Object literal may only specify known properties, and 'data' does not exist in type '{ status: "loading"; }'.
render({ status: 'loading', data: [] });
```

Each state carries exactly the data it needs. The nonsense combinations cannot be written.

## Exhaustiveness: never forget a case

```ts
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

function icon(state: RequestState): string {
  switch (state.status) {
    case 'loading':
      return '⏳';
    case 'success':
      return '✅';
    case 'error':
      return '❌';
    default:
      return assertNever(state); // if a new status is added and not handled, this line stops compiling
  }
}

console.log(icon({ status: 'error', message: 'timeout' })); // ❌
```

`never` is the type with no values. After all cases are handled, nothing is left, so `state` is `never`. Add `{ status: 'cancelled' }` to the union and `assertNever(state)` becomes an error, pointing you to every `switch` to update.

## Common mistakes

- **Optional fields instead of variants.** `data?` and `error?` in one object let both or neither be set. Split them into variants.
- **A discriminant that is just `string`.** `status: string` cannot be narrowed. It must be a literal in every variant (`'loading'`, `'success'`...).
- **No exhaustiveness check.** Without `assertNever` (or a declared return type), a forgotten case silently returns `undefined`.

## Exercise

Model three payment methods: a card (with the last 4 digits), PayPal (with an email) and a bank transfer (with an IBAN). Write `describePayment(payment)` that returns a short description for each, showing only the first 4 characters of the IBAN.

<details>
<summary>Solution</summary>

```ts
type Payment =
  | { method: 'card'; last4: string }
  | { method: 'paypal'; email: string }
  | { method: 'bank'; iban: string };

function describePayment(payment: Payment): string {
  switch (payment.method) {
    case 'card':
      return `Card ending in ${payment.last4}`;
    case 'paypal':
      return `PayPal (${payment.email})`;
    case 'bank':
      return `Bank transfer to ${payment.iban.slice(0, 4)}…`;
  }
}

console.log(describePayment({ method: 'card', last4: '4242' }));                    // Card ending in 4242
console.log(describePayment({ method: 'bank', iban: 'IT60X0542811101000000123456' })); // Bank transfer to IT60…
```

</details>

## Further reading

- [Union types and narrowing](../unions-and-narrowing/)
- [Design Patterns: State](https://maku85.github.io/design-patterns/lessons/behavioral/state/) and [Interpreter](https://maku85.github.io/design-patterns/lessons/behavioral/interpreter/)
- [TypeScript Handbook: Discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
