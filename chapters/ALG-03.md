# ALG-03 — Cardinality and Lifetime

Status: initial research specification; verification pending.

## Intuition and specification

take(n), take(m) → take(min(n,m)); skip(n), skip(m) → skip(n+m) for nonnegative safe integer counts with safe sums.

## Candidate law and preconditions

take(0) returns an empty completing sequence without subscribing upstream; do not confuse completion with cancellation.

## Verification obligations

Check upstream teardown, zero counts, finite and infinite sources.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
