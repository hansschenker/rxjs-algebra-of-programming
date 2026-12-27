# ALG-05 — Concurrency and Cancellation

Status: initial research specification; verification pending.

## Intuition and specification

Branch admission policies: merge allows overlap, concat queues, switch cancels previous, exhaust ignores while busy.

## Candidate law and preconditions

concatMap(f) and mergeMap(f,1) share a serial admission policy in RxJS 7.8.2; equivalence requires identical projection and lifetime context.

## Verification obligations

Check branch subscription intervals, queue order, errors and outer completion.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
