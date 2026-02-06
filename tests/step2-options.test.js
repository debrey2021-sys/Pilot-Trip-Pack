import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActivityOptions,
  getExposureOptions,
  getExposureConditionLabels
} from '../src/logic/step2-options.js';

function baseState() {
  return {
    customActivities: {
      workout: ['w-custom-1'],
      outdoor: ['o-custom-1']
    },
    customActivityLabels: {
      'w-custom-1': 'Pilates',
      'o-custom-1': 'Photo walk'
    },
    outdoor: {
      conditions: ['rain', 'o-custom-1', 'missing-id']
    }
  };
}

test('getActivityOptions merges workout base options with custom options', () => {
  const options = getActivityOptions('workout', {
    workoutOptions: [{ id: 'weights', label: 'Weights' }],
    state: baseState()
  });
  assert.equal(options.length, 2);
  assert.deepEqual(options[0], { id: 'weights', label: 'Weights' });
  assert.deepEqual(options[1], { id: 'w-custom-1', label: 'Pilates', sub: '', icon: 'plus' });
});

test('getExposureOptions merges exposure base options with custom options', () => {
  const options = getExposureOptions({
    exposureConditions: [{ id: 'rain', label: 'Rain likely' }],
    state: baseState()
  });
  assert.equal(options.length, 2);
  assert.deepEqual(options[1], { id: 'o-custom-1', label: 'Photo walk' });
});

test('getExposureConditionLabels resolves known labels and falls back to Custom', () => {
  const options = [
    { id: 'rain', label: 'Rain likely' },
    { id: 'o-custom-1', label: 'Photo walk' }
  ];
  const labels = getExposureConditionLabels(baseState(), options);
  assert.deepEqual(labels, ['Rain likely', 'Photo walk', 'Custom']);
});
