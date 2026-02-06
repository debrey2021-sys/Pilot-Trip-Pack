import test from 'node:test';
import assert from 'node:assert/strict';
import { createWeatherService } from '../src/services/weather.js';

function createJsonResponse(payload, ok = true, status = 200) {
  return {
    ok,
    status,
    async json() {
      return payload;
    }
  };
}

async function withConsoleWarningsMuted(run) {
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    return await run();
  } finally {
    console.warn = originalWarn;
  }
}

test('getCoords uses airport coordinates when available', async () => {
  const svc = createWeatherService((code) => (
    code === 'JFK'
      ? { code: 'JFK', city: 'New York', lat: 40.64, lon: -73.78 }
      : null
  ));

  const coords = await svc.getCoords('JFK');
  assert.deepEqual(coords, { lat: 40.64, lon: -73.78, name: 'New York' });
});

test('getCoords falls back to geocoding when airport coords missing', async () => {
  const fetchImpl = async (url) => {
    assert.match(url, /geocoding-api\.open-meteo\.com/);
    return createJsonResponse({
      results: [{ latitude: 47.45, longitude: -122.31, name: 'Seattle' }]
    });
  };

  const svc = createWeatherService(
    () => ({ code: 'SEA', city: 'Seattle' }),
    fetchImpl
  );

  const coords = await svc.getCoords('SEA');
  assert.deepEqual(coords, { lat: 47.45, lon: -122.31, name: 'Seattle' });
});

test('getCurrent returns null on fetch errors', async () => {
  const failingFetch = async () => {
    throw new Error('network unavailable');
  };

  const svc = createWeatherService(() => null, failingFetch);
  const current = await withConsoleWarningsMuted(() => svc.getCurrent('JFK', 40.64, -73.78));
  assert.equal(current, null);
});

test('getCondition maps weather code groups', () => {
  const svc = createWeatherService(() => null);
  assert.deepEqual(svc.getCondition(0), { label: 'Sunny', icon: '☀️' });
  assert.deepEqual(svc.getCondition(55), { label: 'Rainy', icon: '🌧️' });
  assert.deepEqual(svc.getCondition(99), { label: 'T-Storms', icon: '⛈️' });
});
