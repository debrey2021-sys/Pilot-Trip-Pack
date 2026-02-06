import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWeatherNotices, getWeatherQuickbarNote } from '../src/logic/weather-feedback.js';

test('buildWeatherNotices returns empty list when no issues', () => {
  const notices = buildWeatherNotices({
    airportDataSource: 'local',
    validOvernightsCount: 2,
    weatherLoadStatus: {
      hasAnyData: true,
      missingCoordsCodes: [],
      partialCodes: []
    }
  });
  assert.deepEqual(notices, []);
});

test('buildWeatherNotices includes dataset, coords, and unavailable notices', () => {
  const notices = buildWeatherNotices({
    airportDataSource: 'none',
    validOvernightsCount: 3,
    weatherLoadStatus: {
      hasAnyData: false,
      missingCoordsCodes: ['ZZZ', 'ZZZ', 'YYY'],
      partialCodes: []
    }
  });
  assert.equal(notices.length, 3);
  assert.match(notices[0], /Airport dataset unavailable/);
  assert.match(notices[1], /ZZZ, YYY/);
  assert.match(notices[2], /Live weather is currently unavailable/);
});

test('buildWeatherNotices includes partial notice when data exists', () => {
  const notices = buildWeatherNotices({
    airportDataSource: 'local',
    validOvernightsCount: 2,
    weatherLoadStatus: {
      hasAnyData: true,
      missingCoordsCodes: [],
      partialCodes: ['JFK', 'JFK', 'BOS']
    }
  });
  assert.equal(notices.length, 1);
  assert.match(notices[0], /JFK, BOS/);
});

test('getWeatherQuickbarNote picks correct status messages', () => {
  assert.equal(getWeatherQuickbarNote({ inFlight: true, attempted: false, hasData: false, weatherFlags: [] }), 'Forecast loading');
  assert.equal(getWeatherQuickbarNote({ inFlight: false, attempted: false, hasData: true, weatherFlags: [] }), 'Mild weather profile');
  assert.equal(getWeatherQuickbarNote({ inFlight: false, attempted: false, hasData: true, weatherFlags: ['Rain'] }), 'Weather: Rain');
  assert.equal(getWeatherQuickbarNote({ inFlight: false, attempted: true, hasData: false, weatherFlags: [] }), 'Live forecast unavailable');
  assert.equal(getWeatherQuickbarNote({ inFlight: false, attempted: false, hasData: false, weatherFlags: [] }), 'Forecast pending');
});
