# RxJS — The Algebra of Programming

> If reactive operators obey identifiable laws, reactive programs can be calculated, transformed, simplified and verified.

Authors: Hans Schenker and ChatGPT (OpenAI, AI co-author and research contributor).

Target: RxJS 7.8.2, TypeScript, functional style. Inspired by Richard Bird and Oege de Moor, [Algebra of Programming](https://www.cs.ox.ac.uk/publications/books/algebra/). This is an independent reactive extension, not a claim that Bird established RxJS laws.

## Research programme

- [ALG-01 — Identity and Composition](chapters/ALG-01.md)
- [ALG-02 — Transformation and Selection](chapters/ALG-02.md)
- [ALG-03 — Cardinality and Lifetime](chapters/ALG-03.md)
- [ALG-04 — Temporal Equivalence](chapters/ALG-04.md)
- [ALG-05 — Concurrency and Cancellation](chapters/ALG-05.md)
- [ALG-06 — Distribution and Sharing](chapters/ALG-06.md)
- [ALG-07 — Workflow Normalization](chapters/ALG-07.md)
- [ALG-08 — Property-based Verification](chapters/ALG-08.md)
- [ALG-09 — Automated Program Derivation](chapters/ALG-09.md)

## Method

Intuition → Specification → Verification. Each law states its observation model, preconditions, counterexamples and verification obligations. Observe values, time, order, concurrency, cancellation, termination, sharing and effects. Candidate laws are not universally valid; tests are not proofs. Initial chapters are research specifications, not executed experiments.

## Essential statements

- Operator knowledge enables selection. Operator laws enable derivation.
- An operator describes behavior; a law describes relationships between behaviors; an algebra enables calculation of behaviors.
- The Construction Engine aims to derive correct reactive computations from behavioral specifications.

## Related work

[Construction Engine](https://github.com/hansschenker/rxjs-cse) · [Algebra of Operations](https://github.com/hansschenker/rxjs-algebra-of-operations) · [RxJS source v7.8.2](https://github.com/ReactiveX/rxjs/tree/7.8.2)
