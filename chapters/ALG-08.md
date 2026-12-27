# ALG-08 — Property-based Verification

Status: initial research specification; verification pending.

## Intuition and specification

Generate sources, functions from a finite pure function family, schedules and subscription windows. Compare selected observation dimensions.

## Candidate law and preconditions

Use fast-check with RxJS TestScheduler; finite tests falsify claims but do not prove universal laws.

## Verification obligations

Include reproducible seeds, shrinking, negative controls and independent expected traces.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
