import test from 'node:test';
import assert from 'node:assert/strict';
import { registerStep2Actions } from '../src/ui/step2-actions.js';

function createState() {
  return {
    planCardsOpen: { workout: false },
    workout: { planned: false, sessions: 0, rewear: 'Sometimes' },
    outdoor: { planned: false, conditions: [], exposureLevel: 'Moderate' },
    commute: { planned: false, beforeDays: 0, afterDays: 0, sleep: [] },
    step2AdvancedOpen: false,
    laundryEnabled: false,
    laundryTiming: 'mid-trip',
    packStyle: 'Normal',
    addingCustom: { workout: false, outdoor: false },
    customActivityLabels: {},
    customActivities: { workout: [], outdoor: [] },
    customSuggestedItems: [],
    gear: {},
    workoutActivities: []
  };
}

test('setPrimaryActivityMode enables modules and seeds defaults from weather', () => {
  const state = createState();
  let persistCalls = 0;
  let renderCalls = 0;
  const fakeWindow = {};
  const fakeDocument = { getElementById: () => null };

  registerStep2Actions({
    state,
    persistState: () => { persistCalls += 1; },
    safeRenderPlanCards: () => { renderCalls += 1; },
    getWeatherSignals: () => ({ rain: true, cold: false, wind: true, hot: false, snow: false }),
    windowRef: fakeWindow,
    documentRef: fakeDocument,
    setTimeoutFn: () => {}
  });

  fakeWindow.setPrimaryActivityMode('both');
  assert.equal(state.workout.planned, true);
  assert.equal(state.workout.sessions, 1);
  assert.equal(state.outdoor.planned, true);
  assert.deepEqual(state.outdoor.conditions, ['rain', 'wind']);
  assert.equal(persistCalls, 1);
  assert.equal(renderCalls, 1);
});

test('togglePlanOptional enables workout and opens module', () => {
  const state = createState();
  const fakeWindow = {};

  registerStep2Actions({
    state,
    persistState: () => {},
    safeRenderPlanCards: () => {},
    getWeatherSignals: () => ({ rain: false, cold: false, wind: false, hot: false, snow: false }),
    windowRef: fakeWindow,
    documentRef: { getElementById: () => null },
    setTimeoutFn: () => {}
  });

  fakeWindow.togglePlanOptional('workout', true);
  assert.equal(state.workout.planned, true);
  assert.equal(state.workout.sessions, 1);
  assert.equal(state.planCardsOpen.workout, true);
});

test('saveCustomActivity persists workout custom activity from input', () => {
  const state = createState();
  const fakeWindow = {};
  const fakeDocument = {
    getElementById(id) {
      if (id === 'workout-custom-input') return { value: 'Pilates' };
      return null;
    }
  };

  registerStep2Actions({
    state,
    persistState: () => {},
    safeRenderPlanCards: () => {},
    getWeatherSignals: () => ({ rain: false, cold: false, wind: false, hot: false, snow: false }),
    windowRef: fakeWindow,
    documentRef: fakeDocument,
    setTimeoutFn: () => {}
  });

  fakeWindow.saveCustomActivity('workout');
  assert.equal(state.customActivities.workout.length, 1);
  const id = state.customActivities.workout[0];
  assert.equal(state.customActivityLabels[id], 'Pilates');
  assert.equal(state.workoutActivities.includes(id), true);
  assert.equal(state.customSuggestedItems.length, 1);
});
