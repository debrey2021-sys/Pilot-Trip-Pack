import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getISODate,
  createOvernightsForTripLength,
  appendOvernight,
  removeOvernightAtIndex,
  setOvernightCodeAtIndex,
  setOvernightDateAtIndex
} from '../src/logic/overnights.js';

test('getISODate returns ISO day string with offset', () => {
  const value = getISODate(2, new Date('2026-02-10T12:00:00Z'));
  assert.equal(value, '2026-02-12');
});

test('createOvernightsForTripLength returns len-1 rows', () => {
  const rows = createOvernightsForTripLength(4, (offset) => `2026-02-1${offset}`);
  assert.deepEqual(rows, [
    { code: '', date: '2026-02-10' },
    { code: '', date: '2026-02-11' },
    { code: '', date: '2026-02-12' }
  ]);
});

test('appendOvernight adds one row using current length offset', () => {
  const rows = appendOvernight([{ code: 'JFK', date: '2026-02-10' }], (offset) => `d${offset}`);
  assert.deepEqual(rows, [
    { code: 'JFK', date: '2026-02-10' },
    { code: '', date: 'd1' }
  ]);
});

test('removeOvernightAtIndex removes only target index', () => {
  const rows = removeOvernightAtIndex(
    [{ code: 'JFK' }, { code: 'BOS' }, { code: 'ORD' }],
    1
  );
  assert.deepEqual(rows, [{ code: 'JFK' }, { code: 'ORD' }]);
});

test('setOvernightCodeAtIndex updates target row code', () => {
  const rows = setOvernightCodeAtIndex(
    [{ code: 'JFK', date: 'x' }, { code: 'BOS', date: 'y' }],
    1,
    'LAX'
  );
  assert.deepEqual(rows, [{ code: 'JFK', date: 'x' }, { code: 'LAX', date: 'y' }]);
});

test('setOvernightDateAtIndex updates target row date', () => {
  const rows = setOvernightDateAtIndex(
    [{ code: 'JFK', date: 'x' }, { code: 'BOS', date: 'y' }],
    0,
    '2026-02-10'
  );
  assert.deepEqual(rows, [{ code: 'JFK', date: '2026-02-10' }, { code: 'BOS', date: 'y' }]);
});
