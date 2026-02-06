import test from 'node:test';
import assert from 'node:assert/strict';
import {
  renderOvernightRow,
  getAirportAutocompleteMatches,
  renderAirportAutocomplete
} from '../src/ui/overnights.js';

test('renderOvernightRow includes expected input bindings', () => {
  const html = renderOvernightRow({ code: 'JFK', date: '2026-02-10' }, 2);
  assert.match(html, /value="JFK"/);
  assert.match(html, /value="2026-02-10"/);
  assert.match(html, /data-idx="2"/);
  assert.match(html, /onclick="removeOvernight\(2\)"/);
});

test('getAirportAutocompleteMatches filters by uppercase prefix and limit', () => {
  const matches = getAirportAutocompleteMatches(
    [{ code: 'JFK' }, { code: 'JFA' }, { code: 'LAX' }, { code: 'JFB' }, { code: 'JFC' }, { code: 'JFD' }],
    'jf',
    3
  );
  assert.deepEqual(matches.map((m) => m.code), ['JFK', 'JFA', 'JFB']);
});

test('renderAirportAutocomplete renders clickable rows', () => {
  const html = renderAirportAutocomplete(
    [{ code: 'BOS', city: 'Boston' }, { code: 'BWI', city: 'Baltimore' }],
    1
  );
  assert.match(html, /selectApt\(1, 'BOS'\)/);
  assert.match(html, /<strong>BOS<\/strong> Boston/);
  assert.match(html, /selectApt\(1, 'BWI'\)/);
});
