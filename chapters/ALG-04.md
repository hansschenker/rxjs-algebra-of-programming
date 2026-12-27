# ALG-04 — Temporal Equivalence

Status: initial research specification; verification pending.

## Intuition and specification

Define timed notification traces relative to subscription and scheduler. Equal values alone do not imply equal time.

## Candidate law and preconditions

delay(10), delay(20) versus delay(30) is a candidate under virtual scheduling and restricted sources; error delivery and scheduling ties require examination.

## Verification obligations

Use TestScheduler, simultaneous events and error traces.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
