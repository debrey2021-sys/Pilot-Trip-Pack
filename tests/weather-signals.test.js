import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateWeatherSignals } from '../src/logic/weather-signals.js';

function getISODate(offset) {
  const d = new Date('2026-02-01T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

test('calculateWeatherSignals reports no data when cache has no entries', () => {
  const signals = calculateWeatherSignals(
    [{ code: 'JFK', date: '2026-02-10' }],
    {},
    getISODate
  );
  assert.deepEqual(signals, {
    rain: false,
    cold: false,
    wind: false,
    hot: false,
    snow: false,
    hasData: false
  });
});

test('calculateWeatherSignals sets expected flags from cached weather', () => {
  const cache = {
    'daily:JFK:2026-02-10': { code: 63, precip: 50, low: 33, wind: 18, high: 70 },
    'daily:BOS:2026-02-11': { code: 71, precip: 10, low: 48, wind: 8, high: 86 }
  };
  const signals = calculateWeatherSignals(
    [
      { code: 'JFK', date: '2026-02-10' },
      { code: 'BOS', date: '2026-02-11' }
    ],
    cache,
    getISODate
  );

  assert.deepEqual(signals, {
    rain: true,
    cold: true,
    wind: true,
    hot: true,
    snow: true,
    hasData: true
  });
});
