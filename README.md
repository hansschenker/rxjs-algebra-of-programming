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
- [ALG-10 — The Algebra Already Implemented in RxJS 7.8.2](chapters/ALG-10.md)

## Worked examples

A bike station opens with eight bikes, closes with ten and loses seven along the way. [Follow Richard Bird’s list calculation in ALG-09](chapters/ALG-09.md#deriving-the-minimum-segment-sum) to discover why two numbers of state suffice. Compare a live display with a report issued only at closing, then [run the independent checks](chapters/ALG-09.md#verification).

[Teach `reduce` first](chapters/ALG-10.md#2-teach-reduce-first). Give the same three readings to `count`, `min`, `max` and `toArray`. What must each remember, and what should it report if nothing arrives? Follow the [three levels of algebra](chapters/ALG-10.md#3-three-levels-of-algebra) to the [seeded reduction law](chapters/ALG-10.md#4-the-seeded-reduction-law), then [run the TypeScript experiments](chapters/ALG-10.md#6-verification).

## Method

Intuition → Specification → Verification. Each law states its observation model, preconditions, counterexamples and verification obligations. Observe values, time, order, concurrency, cancellation, termination, sharing and effects. Each candidate law has a scope. ALG-01 through ALG-08 outline research specifications. ALG-09 includes a worked derivation. ALG-10 compares the release source with executable laws and counterexamples. Automating the derivation remains a research goal.

## Essential statements

- Operator knowledge enables selection. Operator laws enable derivation.
- An operator describes behavior; a law describes relationships between behaviors; an algebra enables calculation of behaviors.
- The Construction Engine aims to derive correct reactive computations from behavioral specifications.

## Related work

[Construction Engine](https://github.com/hansschenker/rxjs-cse) · [Algebra of Operations](https://github.com/hansschenker/rxjs-algebra-of-operations) · [RxJS source v7.8.2](https://github.com/ReactiveX/rxjs/tree/7.8.2)
