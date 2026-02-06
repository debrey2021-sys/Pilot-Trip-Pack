import test from 'node:test';
import assert from 'node:assert/strict';
import { getDaysInMonth, formatISODate, parseISODate } from '../src/ui/datepicker.js';

test('getDaysInMonth handles leap and non-leap years', () => {
  assert.equal(getDaysInMonth(2024, 1), 29);
  assert.equal(getDaysInMonth(2025, 1), 28);
});

test('formatISODate outputs YYYY-MM-DD', () => {
  assert.equal(formatISODate(2026, 0, 3), '2026-01-03');
  assert.equal(formatISODate(2026, 10, 12), '2026-11-12');
});

test('parseISODate returns parsed values for valid date', () => {
  assert.deepEqual(parseISODate('2026-02-14'), { year: 2026, monthIndex: 1, day: 14 });
});

test('parseISODate rejects impossible or malformed dates', () => {
  assert.equal(parseISODate('2026-02-30'), null);
  assert.equal(parseISODate('2026-13-10'), null);
  assert.equal(parseISODate('not-a-date'), null);
});
