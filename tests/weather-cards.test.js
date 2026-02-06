import test from 'node:test';
import assert from 'node:assert/strict';
import { renderLayoverWeatherCard } from '../src/ui/weather-cards.js';

test('renderLayoverWeatherCard shows fallback labels when current/forecast missing', () => {
  const html = renderLayoverWeatherCard({
    overnight: { code: 'JFK' },
    date: '2026-02-10',
    coords: { name: 'New York' },
    current: null,
    forecast: null,
    getCondition: () => ({ label: 'Sunny', icon: '☀️' })
  });

  assert.match(html, /JFK • 2026-02-10/);
  assert.match(html, /Current conditions unavailable/);
  assert.match(html, /Current temp/);
});

test('renderLayoverWeatherCard renders condition and chips when data exists', () => {
  const html = renderLayoverWeatherCard({
    overnight: { code: 'BOS' },
    date: '2026-02-11',
    coords: { name: 'Boston' },
    current: { code: 1, temp: 50, feels: 47, wind: 14, gust: 20 },
    forecast: { code: 63, high: 56, low: 41, precip: 60, wind: 22 },
    getCondition: (code) => (code === 63 ? { label: 'Rainy', icon: '🌧️' } : { label: 'Partly Cloudy', icon: '⛅' })
  });

  assert.match(html, /Now: Partly Cloudy/);
  assert.match(html, /H 56° \/ L 41°/);
  assert.match(html, /☔ 60% Precip/);
  assert.match(html, /💨 14 mph/);
});
