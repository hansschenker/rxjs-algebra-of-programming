# ALG-06 — Distribution and Sharing

Status: initial research specification; verification pending.

## Intuition and specification

Sharing changes execution multiplicity, replay and lifetime; moving share across map can change projection execution counts.

## Candidate law and preconditions

For pure total unary f and suitably matched sharing/reset policies, map(f) before or after share may preserve per-consumer values, not necessarily execution traces.

## Verification obligations

Use two staggered consumers and count source subscriptions and projections.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
