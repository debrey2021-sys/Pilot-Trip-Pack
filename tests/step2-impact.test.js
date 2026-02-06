import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getWorkoutOutfitCount,
  getWorkoutShoeSuggestion,
  getExposureImpactItems,
  getPackMultipliers,
  getPackingImpactItems,
  getCommuteImpactItems
} from '../src/logic/step2-impact.js';

test('getWorkoutOutfitCount respects rewear mode', () => {
  const base = { workout: { planned: true, sessions: 4, rewear: 'Sometimes' } };
  assert.equal(getWorkoutOutfitCount(base), 3);
  assert.equal(getWorkoutOutfitCount({ workout: { planned: true, sessions: 4, rewear: 'Never' } }), 4);
  assert.equal(getWorkoutOutfitCount({ workout: { planned: true, sessions: 4, rewear: 'Always' } }), 2);
  assert.equal(getWorkoutOutfitCount({ workout: { planned: false, sessions: 4, rewear: 'Never' } }), 0);
});

test('getWorkoutShoeSuggestion chooses running when treadmill dominates', () => {
  const running = getWorkoutShoeSuggestion({
    workout: { planned: true },
    workoutActivities: ['treadmill']
  });
  const training = getWorkoutShoeSuggestion({
    workout: { planned: true },
    workoutActivities: ['weights', 'spin']
  });
  assert.equal(running, 'Running shoes suggested');
  assert.equal(training, 'Training shoes suggested');
});

test('getExposureImpactItems maps exposure level and weather conditions', () => {
  const items = getExposureImpactItems({
    outdoor: {
      exposureLevel: 'Heavy',
      conditions: ['rain', 'cold', 'wind']
    }
  });
  assert.match(items.join(' | '), /Extra layers \+ spare socks/);
  assert.match(items.join(' | '), /Rain shell/);
  assert.match(items.join(' | '), /Warm layer/);
  assert.match(items.join(' | '), /Windbreaker/);
});

test('getPackMultipliers and getPackingImpactItems reflect style and laundry', () => {
  const state = { packStyle: 'Light', laundryEnabled: true };
  const mult = getPackMultipliers(state);
  assert.equal(mult.packMultiplier, 0.85);
  assert.equal(mult.laundryFactor, 0.85);
  assert.ok(Math.abs(mult.basics - 0.7225) < 1e-9);

  const impact = getPackingImpactItems(state).join(' | ');
  assert.match(impact, /Basics multiplier: 0.72x/);
  assert.match(impact, /Laundry: Enabled/);
  assert.match(impact, /Pack style: Light/);
});

test('getCommuteImpactItems scales with before/after totals', () => {
  const none = getCommuteImpactItems({ commute: { beforeDays: 0, afterDays: 0 } });
  const some = getCommuteImpactItems({ commute: { beforeDays: 1, afterDays: 2 } });
  assert.deepEqual(none, ['No buffer days applied']);
  assert.equal(some[0], '+3 days basics');
  assert.equal(some[1], '+2 casual outfits');
});
