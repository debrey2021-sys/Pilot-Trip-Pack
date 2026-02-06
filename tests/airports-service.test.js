import test from 'node:test';
import assert from 'node:assert/strict';
import { loadAirportData } from '../src/services/airports.js';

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

test('loadAirportData uses local dataset when available', async () => {
  const fetchImpl = async (url) => {
    assert.equal(url, '/data/airports.min.json');
    return createJsonResponse([
      { iata_code: 'JFK', city: 'New York', name: 'John F Kennedy', lat: 40.64, lon: -73.78 }
    ]);
  };

  const result = await loadAirportData(fetchImpl);
  assert.equal(result.source, 'local');
  assert.equal(result.airports.length, 1);
  assert.equal(result.map.JFK.code, 'JFK');
});

test('loadAirportData falls back to remote source when local fails', async () => {
  const fetchImpl = async (url) => {
    if (url === '/data/airports.min.json') {
      return createJsonResponse({}, false, 404);
    }
    assert.match(url, /raw\.githubusercontent\.com/);
    return createJsonResponse([
      { iata_code: 'SEA', city: 'Seattle', name: 'Seattle-Tacoma', lat: 47.45, lon: -122.31 }
    ]);
  };

  const result = await withConsoleWarningsMuted(() => loadAirportData(fetchImpl));
  assert.equal(result.source, 'remote');
  assert.equal(result.airports.length, 1);
  assert.equal(result.map.SEA.code, 'SEA');
});

test('loadAirportData returns empty data when local and remote fail', async () => {
  const fetchImpl = async () => createJsonResponse({}, false, 500);

  const result = await withConsoleWarningsMuted(() => loadAirportData(fetchImpl));
  assert.equal(result.source, 'none');
  assert.equal(result.airports.length, 0);
  assert.deepEqual(result.map, {});
});
