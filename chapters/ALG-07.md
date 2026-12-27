# ALG-07 — Workflow Normalization

Status: initial research specification; verification pending.

## Intuition and specification

Represent workflows as typed operator trees with explicit policies, scheduler and sharing boundaries.

## Candidate law and preconditions

Orient map fusion, filter fusion and take reduction toward fewer nodes; do not rewrite across effects or sharing without proof.

## Verification obligations

Check termination of rewrite strategy and idempotence of normalization; confluence is not assumed.

## Observation contract

Compare next/error/complete notifications, timing, subscription and teardown traces as required by the law. Do not assume that value equivalence implies full behavioral equivalence. Record counterexamples and explicitly exclude unsupported contexts.

## References

- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2)
- [Bird and de Moor — Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/)

[Research index](../README.md)
