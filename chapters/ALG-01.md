# ALG-01 — Identity and Composition

Status: initial research specification; verification pending.

## Intuition and specification

Identity and associativity of operator-function composition; map(identity) preserves value notifications for ordinary sources. Distinguish identity operator x$ => x$ from map(identity), which introduces a subscription boundary.

## Candidate law and preconditions

map(f), map(g) → map(x => g(f(x))) for pure unary total functions; index-sensitive projections require separate reasoning.

## Verification obligations

Compare notifications and subscription logs; include empty, error and never sources.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
