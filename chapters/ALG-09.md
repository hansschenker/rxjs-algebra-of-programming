# ALG-09 — Automated Program Derivation

[Research index](../README.md) · [ALG-07 · Normalization](ALG-07.md) · [ALG-08 · Verification](ALG-08.md)

*Hans Schenker and ChatGPT (OpenAI), AI co-author and research contributor · RxJS 7.8.2*

A bicycle station opens with eight bikes and closes with ten. The dispatcher remembers losing seven bikes in the middle of the day. **How could we discover the two numbers a live display has to remember, starting only from the question the dispatcher asked?**

This chapter works through the calculation by hand. The resulting RxJS workflows have executable tests. Automating the choice and application of the laws remains a research goal for the Construction Engine.

## Essential Statement

> Richard Bird showed how programs can be calculated from the algebra of lists.
>
> Our ambition is to discover how reactive workflows can be calculated from the algebra of Observable Sequences.

This is our interpretation of Bird’s work and our research goal for RxJS.

## Intuition

The dispatcher asks for the largest fall in the bike count between any two observations, in time order. A return is positive and a departure is negative.

| Observation | Opening | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Change | — | +3 | −4 | +2 | −5 | +6 |
| Bikes available | 8 | 11 | 7 | 9 | 4 | 10 |

From 11 to 4 the change is **−7**. The three consecutive reports `[−4, +2, −5]` account for it. The return of two bikes belongs in the calculation. Skipping it would give −9, a fall that never occurred.

A consecutive part of a list is a **segment**. Adding its changes gives the difference between the counts at its two boundaries. So we can forget the opening stock and ask for the **minimum segment sum**. We keep the sign and allow the empty segment, whose sum is zero. A day of returns alone therefore records zero.

## Richard Bird and the Theory of Lists

In [*An Introduction to the Theory of Lists*](https://www.cs.ox.ac.uk/files/3378/PRG56.pdf), Richard S. Bird starts with a description of the result and uses equations to derive a way to compute it. He credits much of the theory to collaboration with Lambert Meertens. Three ideas carry the calculation here.

| Idea in Bird’s report | Question it answers |
| --- | --- |
| Homomorphisms and promotion, §§2.3 and 2.6 | When can we process the parts of a list separately and combine their answers? |
| Accumulation, §3.5 | When can the answer for one prefix help compute the answer for the next? |
| Segment decomposition, §4.2 | Can we group all segments by where they end? |

For example, if `++` joins two lists, a list homomorphism satisfies `h(xs ++ ys) = combine(h(xs), h(ys))` with an associative combination and a suitable identity for empty input. Sums combine by addition. **Two minimum segment sums alone cannot be combined this way.** Both `[−4]` and `[−4, +2]` have minimum −4. Append `[−5]` to each and the answers become −9 and −7. A segment can cross the join. That example tells us what to investigate next.

### What carries over to RxJS?

These correspondences concern values in source order. Subscription, timing, failure and cancellation require their own checks.

| List calculation | RxJS 7.8.2 counterpart | Condition to check |
| --- | --- | --- |
| Map or filter | `map(f)` or `filter(p)` | The functions are pure, total and depend only on the value. A batch boundary can reset an index. |
| Seeded left reduction | `reduce(step, seed)` | Normal completion releases the answer. The update need not be associative when the order is fixed. |
| Accumulation including the empty prefix | `scan(step, seed), startWith(seed)` | A seeded `scan` first emits on input. `startWith` supplies the opening value before connecting upstream. |
| Concatenation and ordered flattening | `concat(a$, b$)` and `concatAll()` | Each preceding sequence must complete for the next to start. A live Branch can emit before its turn. |
| Promotion through flattening | Move a value-only operation into each part | Check whether the move changes indices, effects, sharing or connection times. |

## Specification

Start with a Reactive BDD example. The two readers each receive an independent replay.

- **Given** both readers connect at frame 0 to a source of integer changes.
- **When** +3, −4, +2, −5 and +6 arrive at frames 2, 4, 6, 8 and 10, and the source completes at frame 12.
- **Then** the dispatcher receives zero at frame 0, followed by 0, −4, −4, −7 and −7 at the five report times. The accountant receives only −7 at frame 12. Both complete at frame 12.

The same requirements apply to any ordered sequence of changes.

| Reader | On connection | On each change | On normal completion |
| --- | --- | --- | --- |
| Dispatcher | Show 0 | Show the minimum for the entire prefix, including repeats | Complete without another value |
| Accountant | Wait | Wait | Emit one minimum and complete, even for an empty day |

The source sets the report times. Neither workflow adds a clock or shares state. An error reaches the reader without a closing result. Unsubscribing closes that connection silently. If the source stays open forever, only the dispatcher sees updates.

In the equations below, `xs` is the list seen so far, `x` is one new change, and `[]` is the empty list. Assume exact integer addition and comparison. For the TypeScript implementation, keep inputs and every intermediate sum within JavaScript’s safe integer range.

## Deriving the minimum segment sum

### 1. Write the obvious solution

Let `S(xs)` be the answer for the whole list.

```text
S(xs) = minimum(sum(segment) for segment in segments(xs))
```

There are n(n + 1)/2 nonempty segments. Summing each one from scratch takes Θ(n³) time in total. This slow description will be useful later as an independent check.

### 2. Group segments by their end

A **prefix** starts at the beginning. A **suffix** ends at the end. Every segment is a suffix of the prefix ending at that segment’s right boundary. For example, `[−4, +2]` is a suffix of `[+3, −4, +2]`.

Call the smallest suffix sum `T`. Taking a minimum within each group and then the minimum of those results gives Bird’s segment decomposition for this problem.

```text
T(xs) = minimum(sum(suffix) for suffix in suffixes(xs))
S(xs) = minimum(T(prefix) for prefix in prefixes(xs))
```

Include the empty prefix and the empty suffix. The empty segment may appear in several groups. Repeating zero cannot change a minimum.

### 3. Find the update for one new report

A suffix of `xs ++ [x]` is either empty or an old suffix followed by `x`. The useful law is that adding the same number preserves order, so `min(a + x, b + x) = min(a, b) + x`. We can take the minimum before doing the addition.

```text
T(xs ++ [x])
  = min(0, minimum(sum(suffix) + x for suffix in suffixes(xs)))
  = min(0, minimum(sum(suffix) for suffix in suffixes(xs)) + x)
  = min(0, T(xs) + x)
```

All earlier prefixes are still present. The new prefix contributes just one more candidate.

```text
T([]) = 0                            S([]) = 0
T(xs ++ [x]) = min(0, T(xs) + x)     S(xs ++ [x]) = min(S(xs), T(xs ++ [x]))
```

This proves both invariants by induction. Zero is correct for the empty list. The first update considers every possible new ending. The second covers all previous endings plus the new one. Each change takes constant work and retains two numbers, so the computation uses **Θ(n) time and Θ(1) auxiliary space** under the stated arithmetic assumptions.

### 4. Follow the state

| Change | Opening | +3 | −4 | +2 | −5 | +6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| T · minimum ending here | 0 | 0 | −4 | −2 | −7 | −1 |
| S · record so far | 0 | 0 | −4 | −4 | −7 | −7 |

Watch **+2**. The display stays at −4 while the ending sum rises to −2. That hidden change explains why the next −5 produces −7. A workflow that feeds only the displayed record back into the calculation would give the wrong answer.

## From the derivation to a workflow

The Construction Engine needs to preserve the reason for each choice. This proposed TypeScript type records the decisions for this one problem. A caller would select one of the two emission rules.

```ts
type MinimumSegmentRequest = {
  input: 'ordered-safe-integer-changes'
  segment: 'contiguous-including-empty'
  result: 'minimum-sum'
  emit: 'opening-and-each-prefix' | 'on-completion'
  state: 'per-subscription'
}
```

| Step | Rule | Evidence or guard |
| --- | --- | --- |
| Interpret the intention | Turn a fall between two observations into a sum of consecutive changes. | Confirm the sign, empty segment policy and observation times. |
| Derive the state | Group by ending, then move addition outside the minimum. | The two equations above justify retaining T and S. |
| Choose the operators | Use `scan` for T. Select a second `scan` or a `reduce` for S. | The reader chooses when to receive the result. |
| Verify the workflow | Compare against direct enumeration and timed expectations. | Check values, repeated reports, termination and upstream subscriptions independently. |

If a requirement falls outside the guards, stop this rewrite. For example, if the segment must be **nonempty**, `[+3]` must give +3 and our zero seed gives 0. For a minimum **product**, a negative multiplier reverses order. The smallest previous product alone is insufficient.

The same discipline applies to the simpler [map fusion](ALG-01.md) example. “Double each number, add one, keep the first three” permits `map(x => 2 * x + 1), take(3)` when the projections are pure, total and value-only. The first-three rule also specifies when to close the connection.

### RxJS 7.8.2 implementation

```ts
import { reduce, scan, startWith, type Observable } from 'rxjs'

const extend = (endingHere: number, change: number) =>
  Math.min(0, endingHere + change)

const smaller = (record: number, endingHere: number) =>
  Math.min(record, endingHere)

export const minimumSoFar = (changes$: Observable<number>) =>
  changes$.pipe(
    scan(extend, 0),
    scan(smaller, 0),
    startWith(0)
  )

export const minimumAtClose = (changes$: Observable<number>) =>
  changes$.pipe(
    scan(extend, 0),
    reduce(smaller, 0)
  )
```

The dispatcher receives `[0, 0, −4, −4, −7, −7]`. The accountant receives `[−7]` at closing. Both use the same calculation. Moving from one observation rule to the other changes the contract.

## Verification

The [executable implementation](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/92d81161e8b22b72530de036ef9c60d705187ea7/src/minimum-segment.ts) and [five tests](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/92d81161e8b22b72530de036ef9c60d705187ea7/test/minimum-segment.test.mjs) live with the [Chapter 5 experiment](https://github.com/hansschenker/rxjs-deep-dive-book-gpt/blob/92d81161e8b22b72530de036ef9c60d705187ea7/chapters/bird-lists.md) in *RxJS Deep Dive*.

- **Values.** Directly sum every contiguous slice. Compare every prefix and the final result for all 3,906 lists of length zero through five over {−2, −1, 0, 1, 2}. This finite check complements the induction above.
- **Time and lifetime.** A virtual clock checks each report and completion, two independent subscriptions, early disconnection and a source error.
- **A boundary case.** Put `take(1)` after `minimumSoFar`. The opening zero satisfies the reader before the source starts. Counting source starts detects a difference that a value-only test misses.

To reproduce the checks in a fresh directory with Node.js 22 or later, run

```bash
git clone https://github.com/hansschenker/rxjs-deep-dive-book-gpt.git
cd rxjs-deep-dive-book-gpt
git checkout --detach 92d81161e8b22b72530de036ef9c60d705187ea7
npm ci
npm run build
node --test test/minimum-segment.test.mjs
```

## References

- Richard S. Bird, [*An Introduction to the Theory of Lists*](https://www.cs.ox.ac.uk/publications/publication3837-abstract.html), Oxford PRG-56, October 1986. [Original PDF](https://www.cs.ox.ac.uk/files/3378/PRG56.pdf), especially §§3.5 and 4.2. Bird credits the minimum segment problem to Gries.
- [Bird’s Utrecht lectures](https://podcasts.ox.ac.uk/introduction-theory-lists), 16–17 December 1986, University of Oxford recording.
- Richard Bird and Oege de Moor, [*Algebra of Programming*](https://www.cs.ox.ac.uk/publications/books/algebra/).
- [RxJS 7.8.2 source](https://github.com/ReactiveX/rxjs/tree/7.8.2) · [scan and reduce internals](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/scanInternals.ts) · [startWith](https://github.com/ReactiveX/rxjs/blob/7.8.2/src/internal/operators/startWith.ts).

[Research index](../README.md) · [Next · The Algebra Already Implemented in RxJS 7.8.2](ALG-10.md)
