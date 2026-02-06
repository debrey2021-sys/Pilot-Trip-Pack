import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStepState } from '../src/logic/validation.js';

function baseState() {
  return {
    tripLength: 3,
    overnights: [{ code: 'JFK', date: '2026-02-10' }],
    workout: { planned: false, sessions: 1 },
    outdoor: { planned: false, conditions: [] }
  };
}

test('step 1 validation passes for complete trip basics', () => {
  const result = validateStepState(baseState(), 1);
  assert.equal(result.ok, true);
});

test('step 1 validation fails when overnight code is missing', () => {
  const state = baseState();
  state.overnights = [{ code: '', date: '2026-02-10' }];
  const result = validateStepState(state, 1);
  assert.equal(result.ok, false);
  assert.match(result.message, /overnight/i);
});

test('step 2 validation fails when workout planned with zero sessions', () => {
  const state = baseState();
  state.workout = { planned: true, sessions: 0 };
  const result = validateStepState(state, 2);
  assert.equal(result.ok, false);
  assert.match(result.message, /workout/i);
});

test('step 2 validation fails when outdoor planned without conditions', () => {
  const state = baseState();
  state.outdoor = { planned: true, conditions: [] };
  const result = validateStepState(state, 2);
  assert.equal(result.ok, false);
  assert.match(result.message, /outdoor/i);
});
