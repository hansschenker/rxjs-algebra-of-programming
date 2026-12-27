import assert from 'node:assert/strict'
import test from 'node:test'
import {
  EMPTY, EmptyError, concatAll, concatMap, count, defer, filter, from, last, map, max, min,
  mergeMap, of, queueScheduler, reduce, scan, startWith, toArray,
  type Observable
} from 'rxjs'
import { TestScheduler } from 'rxjs/testing'

const seed = 8
const add = (stock: number, change: number) => stock + change
const direct = (changes$: Observable<number>) =>
  changes$.pipe(reduce(add, seed))
const fromDisplay = (changes$: Observable<number>) =>
  changes$.pipe(scan(add, seed), startWith(seed), last())
const withDefault = (changes$: Observable<number>) =>
  changes$.pipe(scan(add, seed), last(undefined, seed))

// For synchronous inputs only. A missing completion must also fail the test.
function read<T>(source$: Observable<T>) {
  const values: T[] = []
  let complete = false
  let error: unknown
  const connection = source$.subscribe({
    next: value => values.push(value),
    error: cause => { error = cause },
    complete: () => { complete = true }
  })
  connection.unsubscribe()
  return { values, complete, error }
}

function* changes(remaining: number, prefix: number[] = []): Generator<number[]> {
  yield prefix
  if (remaining > 0) {
    for (const x of [-2, -1, 0, 1, 2]) yield* changes(remaining - 1, [...prefix, x])
  }
}

test('One fold gives four closing reports, with different empty cases', () => {
  const smaller = (a: number, b: number) => a < b ? a : b
  const larger = (a: number, b: number) => a > b ? a : b
  const append = (xs: number[], x: number) => [...xs, x]
  for (const xs of [[], [4], [4, 2, 7], [0, -2, -2, 3]]) {
    const input$ = from(xs)
    const reports = [
      [input$.pipe(count()), input$.pipe(reduce(n => n + 1, 0)), [xs.length]],
      [input$.pipe(min()), input$.pipe(reduce(smaller)), xs.length ? [Math.min(...xs)] : []],
      [input$.pipe(max()), input$.pipe(reduce(larger)), xs.length ? [Math.max(...xs)] : []],
      [input$.pipe(toArray()), defer(() => input$.pipe(reduce(append, [] as number[]))), [xs]]
    ] as const
    for (const [named, derived, values] of reports) {
      const expected = { values, complete: true, error: undefined }
      assert.deepEqual(read<unknown>(named), expected)
      assert.deepEqual(read<unknown>(derived), expected)
    }
  }
})

test('Three calculations agree with an independent stock count on 3,906 lists', () => {
  let checked = 0
  for (const xs of changes(5)) {
    let stock = seed
    for (const x of xs) stock += x
    for (const report of [direct, fromDisplay, withDefault]) {
      assert.deepEqual(read(report(from(xs))), { values: [stock], complete: true, error: undefined })
    }
    checked++
  }
  assert.equal(checked, 3906)
})

test('An empty day exposes a missing or misplaced opening value', () => {
  const missing = read(EMPTY.pipe(scan(add, seed), last()))
  assert.ok(missing.error instanceof EmptyError)
  assert.deepEqual(missing.values, [])
  assert.equal(missing.complete, false)
  assert.deepEqual(read(EMPTY.pipe(startWith(seed), scan(add, seed), last())).values, [16])
  assert.deepEqual(read(fromDisplay(EMPTY)).values, [8])
})

test('Closing time, failure, cancellation and source lifetimes agree', () => {
  new TestScheduler(assert.deepEqual).run(({ cold, expectObservable, expectSubscriptions }) => {
    const cases = [
      ['--a-b-c-|', undefined, '--------(r|)', '^-------!'],
      ['--------|', undefined, '--------(s|)', '^-------!'],
      ['--a-b---#', undefined, '--------#', '^-------!'],
      ['--a-b-c-|', '-----!', '-----', '^----!'],
      ['---------', '--------!', '--------', '^-------!']
    ] as const
    const values = { a: 3, b: -2, c: 1, r: 10, s: 8 }
    for (const [timeline, stop, expected, lifetime] of cases) {
      const source$ = cold(timeline, values)
      for (const report of [direct, fromDisplay, withDefault]) {
        expectObservable(report(source$), stop).toBe(expected, values)
      }
      expectSubscriptions(source$.subscriptions).toBe([lifetime, lifetime, lifetime])
    }
  })
})

test('RxJS 7.8.2 parses a scheduler-shaped seed as a scheduler in startWith', () => {
  const keep = (state: typeof queueScheduler) => state
  const original = read(EMPTY.pipe(reduce(keep, queueScheduler)))
  const display = read(EMPTY.pipe(scan(keep, queueScheduler), startWith(queueScheduler), last()))
  const fallback = read(EMPTY.pipe(scan(keep, queueScheduler), last(undefined, queueScheduler)))
  assert.equal(original.values[0], queueScheduler)
  assert.ok(display.error instanceof EmptyError)
  assert.deepEqual(fallback, original)
})

test('A second filter sees new indices', () => {
  const xs = of(1, 2, 3, 4)
  const even = (x: number) => x % 2 === 0
  const evenIndex = (_: number, i: number) => i % 2 === 0
  assert.deepEqual(read(xs.pipe(filter(even), filter(even))), read(xs.pipe(filter(even))))
  assert.deepEqual(read(xs.pipe(filter(evenIndex))).values, [1, 3])
  assert.deepEqual(read(xs.pipe(filter(evenIndex), filter(evenIndex))).values, [1])
})

test('toArray owns a fresh mutable accumulator for each subscription', () => {
  const result$ = of(1, 2).pipe(toArray())
  const first = read(result$).values[0]
  const second = read(result$).values[0]
  assert.deepEqual(first, [1, 2])
  assert.deepEqual(second, [1, 2])
  assert.notEqual(first, second)
})

test('Equal delivery times can hide different projection times', () => {
  const clock = new TestScheduler(assert.deepEqual)
  const queued: number[] = [], limited: number[] = [], mapped: number[] = []
  clock.run(({ cold, expectObservable }) => {
    const requests$ = cold('-a-b--|', { a: 'A', b: 'B' })
    const project = (calls: number[]) => (id: string) => {
      calls.push(clock.frame)
      return cold('---x|', { x: id })
    }
    for (const replies$ of [
      requests$.pipe(concatMap(project(queued))),
      requests$.pipe(mergeMap(project(limited), 1)),
      requests$.pipe(map(project(mapped)), concatAll())
    ]) {
      expectObservable(replies$).toBe('----a---b|', { a: 'A', b: 'B' })
    }
  })
  assert.deepEqual(queued, [1, 5])
  assert.deepEqual(limited, queued)
  assert.deepEqual(mapped, [1, 3])
})

test('Cancellation can prevent a queued projection entirely', () => {
  const clock = new TestScheduler(assert.deepEqual)
  const queued: string[] = [], mapped: string[] = []
  clock.run(({ cold, expectObservable }) => {
    const requests$ = cold('-a-b--|', { a: 'A', b: 'B' })
    const project = (calls: string[]) => (id: string) => {
      calls.push(id)
      return cold('----x|', { x: id })
    }
    expectObservable(requests$.pipe(concatMap(project(queued))), '----!').toBe('----')
    expectObservable(requests$.pipe(map(project(mapped)), concatAll()), '----!').toBe('----')
  })
  assert.deepEqual(queued, ['A'])
  assert.deepEqual(mapped, ['A', 'B'])
})
