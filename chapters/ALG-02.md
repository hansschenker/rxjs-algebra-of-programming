# ALG-02 — Transformation and Selection

Status: initial research specification; verification pending.

## Intuition and specification

Map and filter fusion; predicates must be pure, total and value-only.

## Candidate law and preconditions

filter(p), filter(q) → filter(x => p(x) && q(x)); do not commute map and filter without transforming the predicate.

## Verification obligations

Use generated arrays and indexed-predicate counterexamples.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
