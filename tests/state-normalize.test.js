import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWizardState } from '../src/logic/state-normalize.js';

function makeBase() {
  return {
    wizardStateVersion: 2,
    briefId: '',
    lastSavedAt: null,
    step: 1,
    tripLength: 3,
    overnights: [],
    workout: { planned: false, sessions: 1, rewear: 'Sometimes' },
    outdoor: { planned: false, exposureLevel: 'Moderate', conditions: [], conditionsInitialized: false },
    commute: { planned: false, beforeDays: 0, afterDays: 0, sleep: [] },
    gear: {},
    packedItems: {},
    packingMode: false,
    gearQuantities: {},
    gearUserAdjusted: {},
    customItems: [],
    customSuggestedItems: [],
    gearCatsOpen: { 'Flight Gear': true },
    packCatsOpen: {},
    packGroupOpen: {},
    checklistSectionsOpen: { 'Critical Flight Items': true },
    workoutActivities: [],
    filterMode: 'all',
    step3Tab: 'configure',
    configureStep: 1,
    configureSearchTerm: '',
    showPacked: false,
    packViewInit: false,
    step3SidebarOpen: false,
    step3MoreActionsOpen: false,
    searchTerm: '',
    addingItemTo: null,
    criticalItems: [],
    clothingPlan: { recommended: [], applied: false },
    addOnsSuggestions: [],
    summaryCounts: { includedTotal: 0, criticalIncluded: 0, criticalMissing: 0, clothingIncluded: 0, addOnsAdded: 0 },
    step3ShowAllByCat: {},
    reviewSectionsOpen: {},
    customActivities: { workout: [], outdoor: [] },
    customActivityLabels: {},
    addingCustom: { workout: false, outdoor: false },
    laundryEnabled: false,
    laundryTiming: 'mid-trip',
    laundryMethod: 'hotel',
    packStyle: 'Normal',
    planCardsOpen: { workout: true, outdoor: true, packing: true, commute: true },
    step2AdvancedOpen: false
  };
}

function normalize(incoming) {
  return normalizeWizardState({
    incoming,
    base: makeBase(),
    version: 2,
    allowedSteps: [1, 2, 3, 4],
    createBriefId: () => 'brief_test_id'
  });
}

test('restores persisted values and enforces defaults for missing fields', () => {
  const next = normalize({
    step: 3,
    tripLength: 5,
    configureStep: 4,
    step3MoreActionsOpen: true,
    workout: { planned: true, sessions: 2 },
    outdoor: { planned: true, conditions: ['rain'] },
    customItems: [{ id: 'x', label: 'X' }]
  });

  assert.equal(next.step, 3);
  assert.equal(next.tripLength, 5);
  assert.equal(next.configureStep, 4);
  assert.equal(next.step3MoreActionsOpen, true);
  assert.equal(next.workout.planned, true);
  assert.equal(next.outdoor.exposureLevel, 'Moderate');
  assert.deepEqual(next.customItems, [{ id: 'x', label: 'X' }]);
  assert.equal(next.briefId, 'brief_test_id');
  assert.equal(next.wizardStateVersion, 2);
});

test('normalizes invalid step and configureStep to safe values', () => {
  const next = normalize({
    step: 99,
    configureStep: 42
  });

  assert.equal(next.step, 1);
  assert.equal(next.configureStep, 1);
});

test('supports legacy workout/outdoor fields and sanitizes arrays', () => {
  const next = normalize({
    isWorkoutPlanned: true,
    workoutSessions: 3,
    isOutdoorPlanned: true,
    outdoor: { conditions: 'bad-shape' },
    customItems: 'bad-shape',
    addOnsSuggestions: 'bad-shape'
  });

  assert.equal(next.workout.planned, true);
  assert.equal(next.workout.sessions, 3);
  assert.equal(next.outdoor.planned, true);
  assert.deepEqual(next.outdoor.conditions, []);
  assert.deepEqual(next.customItems, []);
  assert.deepEqual(next.addOnsSuggestions, []);
});
