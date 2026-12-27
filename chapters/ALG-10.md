# ALG-10 — The Algebra Already Implemented in RxJS 7.8.2

[Research index](../README.md) · [ALG-09 · Automated Program Derivation](ALG-09.md) · [TypeScript experiments](../experiments/ALG-10.test.mts)

*Hans Schenker and ChatGPT (OpenAI), AI co-author and research contributor*

Four operators answer different questions about the same readings. How many arrived? Which was smallest? Which was largest? What were all the readings, in order?

**Teach `reduce` first.** Once a learner understands how to carry an answer forward and release it at completion, they can work out `count`, `min`, `max` and `toArray` by deciding what to remember.

[ALG-09](ALG-09.md) began with a problem and derived a workflow. Here we begin with the RxJS source code and ask which relationships help us teach, construct and check workflows.

## 1. The algebra already implemented in RxJS

Read the middle column in two directions. A developer investigating `count` follows the implementation back to `reduce`. A teacher starts with `reduce` and asks the learner to construct a counter. Follow any operator name to its implementation in the 7.8.2 release.

| Operator | Implemented in terms of | What changes? |
| --- | --- | --- |
| [`reduce`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/reduce.ts#L59-L61) | `scanInternals` | Keep the state until normal completion. |
| [`count`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/count.ts#L59-L61) | `reduce` | Start at zero. Increment for every value or every match. |
| [`min`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/min.ts#L52-L54) | `reduce` | Keep the smaller item. The first item initializes the state. |
| [`max`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/max.ts#L52-L54) | `reduce` | Keep the larger item, again without an explicit seed. |
| [`toArray`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts#L37-L44) | `reduce` | Allocate a fresh array per subscription and append each item. |
| [`scan`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scan.ts#L88-L95) | `scanInternals` | Release the state at every input. |
| [`skip(n)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/skip.ts#L37-L39) | `filter` | Pass values whose zero-based index is at least n. |
| [`concatMap(f)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatMap.ts#L78-L83) | `mergeMap(f, 1)` | Admit one active Branch. Queue further inputs. |
| [`mergeAll(k)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeAll.ts#L64-L66) | `mergeMap(identity, k)` | The values already describe Branches. The default limit is Infinity. |
| [`concatAll()`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/concatAll.ts#L60-L62) | `mergeAll(1)` | Connect to one Branch at a time. |
| [`concat(...inputs)`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/observable/concat.ts#L113-L115) | `from` followed by `concatAll()` | Turn the supplied inputs into a sequence of Branches and visit them in order. |

The table describes the ordinary public calls. The first and sixth rows expose a shared internal function. The other rows show one public operation built with another. A shared implementation suggests a question about behavior. We still need an equation and its conditions before we can substitute one workflow for another.

## 2. Teach reduce first

Imagine a sensor sends **4**, **2** and **7**, then completes. A reader wants one answer at closing. Give the learner a piece of paper with room for the current state. After each report, cover the input and ask three questions.

1. What state do we have before the first reading?
2. How does the next reading change that state?
3. What should the reader receive if the sensor closes without a reading?

Here are four ways to fill in the paper. Each intermediate column shows private state. Only the closing column reaches the reader.

| Question | Opening | After 4 | After 2 | After 7 | At completion | Operator |
| --- | --- | --- | --- | --- | --- | --- |
| How many? | 0 | 1 | 2 | 3 | 3 | `count()` |
| Which is smallest? | Unset | 4 | 2 | 2 | 2 | `min()` |
| Which is largest? | Unset | 4 | 4 | 7 | 7 | `max()` |
| Which arrived, in order? | [] | [4] | [4, 2] | [4, 2, 7] | [4, 2, 7] | `toArray()` |

**Try an empty day.** Counting yields 0. Collecting yields one empty array. There is no smallest or largest reading, so both selectors complete without a value. Starting the minimum at zero would invent a reading and give the wrong answer even on our three positive inputs.

Now derive all four descriptions for a sequence of ordinary finite numbers. Each line describes an independent calculation. Connecting to all four separately would subscribe to the source four times.

```ts
import { defer, reduce, type Observable } from 'rxjs'

const closingReports = (readings$: Observable<number>) => ({
  count$: readings$.pipe(reduce(n => n + 1, 0)),
  min$: readings$.pipe(reduce((a, b) => a < b ? a : b)),
  max$: readings$.pipe(reduce((a, b) => a > b ? a : b)),
  all$: defer(() => readings$.pipe(
    reduce((xs, x) => [...xs, x], [] as number[])
  ))
})
```

The last calculation copies the array on every step to make the update visible. The library [appends in place](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/toArray.ts#L5) to an array it creates for each connection. Both keep the ordered readings. The library avoids copying the entire prefix at every step. Unlike the other three reports, this one needs memory that grows with the input.

**Where to teach next.** Keep the update and change the moment of delivery to introduce `scan`. In a selection lesson, teach `filter` and derive `skip` by looking at the index. Once learners understand Branches, teach `mergeMap` and ask what happens when the concurrency limit becomes one. The middle column gives a useful teaching order within each family. The private helper `scanInternals` can wait until the reader wants to see how RxJS implements the two policies.

## 3. Three levels of algebra

The following is our teaching model. Follow one question through all three levels. A station opens with eight bikes. The changes are +3, −2 and +1.

| Level | Question | What the station tells us |
| --- | --- | --- |
| 1 · Algebra of Values | What does one update calculate? | Adding 3 to 8 gives 11. The update function contains the domain rule. |
| 2 · Algebra of Sequences | How do updates compose in order? | The successive stocks are 8, 11, 9, 10 including the opening state. The last is 10. |
| 3 · Algebra of Reactive Computation | When and for whom does an answer become visible? | The display reports each change. The closing report waits for completion. If its reader leaves early, it delivers no result. |

At level 3 we also ask who activates the source, which Branches can overlap, who owns cancellation and what a late reader can see after sharing. Those choices can change the result while the arithmetic stays the same.

## 4. The seeded reduction law

In [§3.5 of *An Introduction to the Theory of Lists*](https://www.cs.ox.ac.uk/files/3378/PRG56.pdf#page=30), Richard Bird relates left reduction to the last value of an accumulation. The accumulation includes the result for the empty prefix. Call that initial state the **seed**.

The [RxJS description of `reduce`](https://rxjs.dev/api/operators/reduce) suggests following `scan` with `last`. Try this with eight bikes on a day when no reports arrive.

| Calculation | What reaches the reader when the source completes empty? |
| --- | --- |
| `reduce(add, 8)` | 8, then completion |
| `scan(add, 8), last()` | `EmptyError` |
| `startWith(8), scan(add, 8), last()` | 16, then completion. The opening stock was counted twice. |
| `scan(add, 8), startWith(8), last()` | 8, then completion |

A seeded `scan` keeps the seed internally. To reproduce Bird’s accumulation, put `startWith` **after** `scan`. This adds a state to the output history without treating it as a change in stock.

```ts
source$.pipe(reduce(step, seed))

source$.pipe(scan(step, seed), startWith(seed), last())
```

**Why it works.** Let the initial state be s₀. After the first k changes both calculations have applied the same update k times in the same order and reached sₖ. The second workflow presents s₀ through sₖ to `last`. At normal completion it selects sₖ, including s₀ when k is zero. Both forward a source error without a closing value. If the reader disconnects first, neither emits the closing result.

**Scope.** Compare the reader’s timed notifications and the upstream subscription interval on independent replays of the same ordinary, non-reentrant source. Use a pure, total update, an explicit immutable seed and no change of scheduling or sharing. The seed must be treated as data by `startWith`. We do not equate internal subscription counts, allocation costs or the experience of a reader who joins an already running shared display.

### A version-specific exception

RxJS 7.8.2 [checks the last argument of `startWith`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts#L59-L66) for a [callable `schedule` property](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/util/isScheduler.ts#L4-L6). If the seed itself is `queueScheduler`, the first calculation returns that object on empty completion. The second interprets it as a scheduler, supplies no opening value and ends in `EmptyError`.

For such a seed, use the default argument of [`last`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/last.ts#L80-L91) to supply the empty case directly.

```ts
source$.pipe(scan(step, seed), last(undefined, seed))
```

### What the implementation shares

In [`scanInternals`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scanInternals.ts#L26-L59) the two public operators use the same state update. The decisions about delivery are separate.

| Decision with a seed | `scan` | `reduce` |
| --- | --- | --- |
| Update state on each input | Yes | Yes |
| Emit the updated state immediately | Yes | No |
| Emit a state on normal completion | No | Yes |
| Emit the seed on empty completion | No | Yes |

This is a concrete example of **Behavior = Strategy + Policy + Parameterization**. The strategy is accumulation. The policy chooses when to release the state. The update function and seed supply the parameters.

## 5. Which rewrites are safe?

Treat the following as candidate rules for the Construction Engine. For the first four, compare values in order under the same activation and timing assumptions, using pure, total, value-only functions. Identity means leaving the sequence unchanged.

| Proposed change | Simpler description | What to verify |
| --- | --- | --- |
| Identity | Omit `map(x => x)` | The reader observes the same values. A subscriber that inspects the wiring can see a difference. |
| Map fusion | Replace `map(f), map(g)` with `map(x => g(f(x)))` | Apply f before g. |
| Filter fusion | Replace `filter(p), filter(q)` with `filter(x => p(x) && q(x))` | Keep the order and short-circuit the second test. |
| Filter idempotence | Replace `filter(p), filter(p)` with `filter(p)` | The predicate must see the same relevant input both times. |
| Seeded reduction | Replace `scan(step, seed), startWith(seed), last()` with `reduce(step, seed)` | Check the [seed, observation and lifetime conditions](#4-the-seeded-reduction-law). |

### A filter sees its own input

Give `[1, 2, 3, 4]` to a predicate that accepts even **indices**. The first filter keeps 1 and 3. The next filter sees those values at indices 0 and 1 and keeps only 1. [Each filter counts its own inputs](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/filter.ts#L61-L73). A pure function can still depend on an index whose meaning changed.

### A queue can delay the projection

A arrives at frame 1 and B at frame 3. Each Branch replies three frames after connection and completes one frame later. The projection records when it runs and returns an on-demand Branch.

| Workflow | Call the projection for A | Call it for B | Deliver A | Deliver B |
| --- | ---: | ---: | ---: | ---: |
| `concatMap(f)` | 1 | 5 | 4 | 8 |
| `mergeMap(f, 1)` | 1 | 5 | 4 | 8 |
| `map(f), concatAll()` | 1 | 3 | 4 | 8 |

The first two queue B’s **input** until A finishes. The last calls f immediately and queues B’s **Branch**. Compare [admission in `mergeInternals`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/mergeInternals.ts#L53-L71) with [projection in `map`](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/map.ts#L47-L58). If the reader leaves after B arrives and before A finishes, only the last workflow has called f for B. That matters if creating a Branch starts work or throws.

A Construction Engine should record the proposed equation, the assumptions that justify it, the observations it preserves and a counterexample outside those assumptions. In this example the replies agree. Observing the projection calls rules out an unconditional rewrite.

## 6. Verification

Use Node.js 24 and run these commands from the repository root.

```bash
cd experiments
npm ci
npm test
```

The [nine TypeScript tests](../experiments/ALG-10.test.mts) check the four derived reports, empty input, independent arrays, the scheduler exception, the filter counterexample and both queue experiments. Direct reduction, the final display value and the default supplied to `last` are compared with an independent stock count on all 3,906 lists of length zero through five over {−2, −1, 0, 1, 2}. A virtual clock also checks completion, failure, cancellation and source lifetimes.

These finite checks exercise the implementation. The argument in section 4 explains the law. For a second application, compare the [bike station’s largest drop](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/20832fa0ed47cbd5b2e44337bad54ee0d2a39fab/chapters/bird-lists.md#can-we-derive-the-closing-report-from-the-display) with its closing report.

## Essential Statements

These statements express our interpretation of the connection between Bird’s work and RxJS.

> An operator expresses a behavior. An algebra expresses the relationships between behaviors.

> The implementation of RxJS reveals how operators are constructed. The algebra of RxJS reveals how reactive programs can be calculated.

> Richard Bird calculated programs over lists. Our ambition is to calculate reactive programs over values moving through time.

[Research index](../README.md) · [Previous chapter](ALG-09.md) · [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2/src/internal)
