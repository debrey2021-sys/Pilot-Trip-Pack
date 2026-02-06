import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleWorkoutActivity,
  toggleExposureConditionInState,
  startCustomActivityInState,
  cancelCustomActivityInState,
  addCustomSuggestedItem,
  saveCustomActivityInState
} from '../src/logic/step2-custom-activity.js';

function baseState() {
  return {
    workoutActivities: ['weights'],
    outdoor: { conditions: ['rain'] },
    addingCustom: { workout: false, outdoor: false },
    customActivityLabels: {},
    customActivities: { workout: [], outdoor: [] },
    customSuggestedItems: [],
    gear: {}
  };
}

test('toggleWorkoutActivity toggles id in workoutActivities', () => {
  const state = baseState();
  toggleWorkoutActivity(state, 'weights');
  assert.deepEqual(state.workoutActivities, []);
  toggleWorkoutActivity(state, 'treadmill');
  assert.deepEqual(state.workoutActivities, ['treadmill']);
});

test('toggleExposureConditionInState toggles id in outdoor conditions', () => {
  const state = baseState();
  toggleExposureConditionInState(state, 'rain');
  assert.deepEqual(state.outdoor.conditions, []);
  toggleExposureConditionInState(state, 'wind');
  assert.deepEqual(state.outdoor.conditions, ['wind']);
});

test('start/cancel custom activity update addingCustom flags', () => {
  const state = baseState();
  startCustomActivityInState(state, 'workout');
  assert.equal(state.addingCustom.workout, true);
  cancelCustomActivityInState(state, 'workout');
  assert.equal(state.addingCustom.workout, false);
});

test('addCustomSuggestedItem adds deduped suggested item and gear key', () => {
  const state = baseState();
  const idA = addCustomSuggestedItem(state, 'Pilates', 'workout', 123);
  const idB = addCustomSuggestedItem(state, 'pilates', 'workout', 456);
  assert.equal(idA, 'suggested-workout-123');
  assert.equal(idB, idA);
  assert.equal(state.customSuggestedItems.length, 1);
  assert.equal(state.gear[idA], false);
});

test('saveCustomActivityInState stores activity, assigns label, and suggests gear', () => {
  const state = baseState();
  const id = saveCustomActivityInState(state, 'outdoor', 'Photo walk', 999);
  assert.equal(id, 'custom-outdoor-999');
  assert.equal(state.customActivityLabels[id], 'Photo walk');
  assert.deepEqual(state.customActivities.outdoor, [id]);
  assert.deepEqual(state.outdoor.conditions, ['rain', id]);
  assert.equal(state.addingCustom.outdoor, false);
  assert.equal(state.customSuggestedItems[0].type, 'exposure');
});
