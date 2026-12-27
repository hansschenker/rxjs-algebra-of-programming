# ALG-09 — Automated Program Derivation

Status: initial research specification; verification pending.

## Intuition and specification

Translate intention to Reactive BDD, typed intermediate representation, guarded rewrites, RxJS emission and independent verification.

## Candidate law and preconditions

Example: transform each value by doubling then incrementing and retain first three → map(x => 2*x+1), take(3), under pure value-only semantics.

## Verification obligations

Reject unsupported requirements; record each rule, precondition and verification obligation.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
