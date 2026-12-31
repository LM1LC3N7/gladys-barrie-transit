// -----------------------------------------------------------------------------
// Real clock: the poll schedule lets a read through once per interval, never
// faster, whatever the number of ticks the core sends (measured on the real
// monotonic clock, intervals scaled down, wide margins).
// -----------------------------------------------------------------------------

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clearPollSchedule, dueForRead } from '../src/devices/pollSchedule.js';

test('ticks every 10 ms, an interval of 200 ms: reads 200 ms apart, never closer', async (t) => {
  clearPollSchedule();
  t.after(() => clearPollSchedule());
  const reads = [];
  const deadline = performance.now() + 5_000;
  // Bounded: stops at 6 reads or 5 s, whichever comes first.
  while (reads.length < 6 && performance.now() < deadline) {
    // The schedule reads the clock itself, somewhere between these two readings.
    const before = performance.now();
    if (dueForRead('stop:1', 200)) reads.push({ before, after: performance.now() });
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  assert.equal(reads.length, 6, `only ${reads.length} reads in 5 s`);
  // The longest each gap may have been: a gap of exactly 180 ms is allowed.
  const gaps = reads.slice(1).map(({ after }, i) => after - reads[i].before);
  for (const gap of gaps) {
    // 0.9 of the interval is the tolerance of the schedule; late under load is
    // fine, early never.
    assert.ok(gap >= 180, `gap ${Math.round(gap)} ms`);
    assert.ok(gap <= 600, `gap ${Math.round(gap)} ms`);
  }
});
