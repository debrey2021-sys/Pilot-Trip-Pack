import test from 'node:test';
import assert from 'node:assert/strict';
import { createStep3Helpers } from '../src/logic/step3-helpers.js';

function makeBaseState() {
  return {
    tripLength: 5,
    gear: {
      'ID / Passport': true,
      Tie: true,
      'Laptop': true,
      'c-undershirt': true,
      'Extra battery pack': false
    },
    packedItems: {
      'ID / Passport': true,
      Tie: false,
      Laptop: false
    },
    addOnsSuggestions: [
      { id: 'c-umbrella', added: false },
      { id: 'Extra battery pack', added: false }
    ],
    customItems: [],
    clothingPlan: { recommended: [], applied: false },
    summaryCounts: {},
    criticalItems: [],
    gearQuantities: {},
    gearUserAdjusted: {},
    workout: { planned: true, sessions: 2 },
    outdoor: { planned: true, exposureLevel: 'Moderate', conditions: ['rain'] },
    commute: { planned: false, beforeDays: 0, afterDays: 0, sleep: [] },
    laundryEnabled: true
  };
}

function makeFullList() {
  return [
    { id: 'ID / Passport', label: 'ID / Passport', category: 'Flight Gear', isCritical: true },
    { id: 'Tie', label: 'Tie', category: 'Flight Gear', isCritical: true },
    { id: 'Laptop', label: 'Laptop', category: 'Tech & EFB', isCritical: true },
    { id: 'Extra battery pack', label: 'Extra battery pack', category: 'Tech & EFB', isCritical: false },
    { id: 'c-undershirt', label: 'Undershirts', category: 'Clothing', isCritical: false },
    { id: 'Toothbrush', label: 'Toothbrush', category: 'Toiletries', isCritical: false }
  ];
}

function makeHelpers(state) {
  const PACK_ITEM_DEFS = {
    'c-umbrella': { label: 'Compact umbrella', category: 'Clothing', countable: false },
    's-laundry-bag': { label: 'Laundry wash bag', category: 'Trip Suggestions', countable: false }
  };
  const GEAR_DATA = {
    'Flight Gear': ['ID / Passport', 'Tie'],
    'Tech & EFB': ['Laptop', 'Extra battery pack'],
    Toiletries: ['Toothbrush'],
    Misc: ['Snacks']
  };
  const buildPackPlan = () => ({ clothingItems: ['c-undershirt'] });
  const getWeatherSignals = () => ({ rain: true, cold: false, wind: false, hot: false, snow: false });

  return createStep3Helpers({ state, buildPackPlan, getWeatherSignals, PACK_ITEM_DEFS, GEAR_DATA });
}

test('configure steps mark critical step with all critical ids including Tie', () => {
  const state = makeBaseState();
  const helpers = makeHelpers(state);
  const steps = helpers.getConfigureSteps(makeFullList());
  const criticalStep = steps.find((s) => s.key === 'critical');
  assert.ok(criticalStep);
  assert.deepEqual(
    criticalStep.recommendedIds.sort(),
    ['ID / Passport', 'Laptop', 'Tie'].sort()
  );
});

test('step 3 metrics compute critical included/packed/missing accurately', () => {
  const state = makeBaseState();
  const helpers = makeHelpers(state);
  const metrics = helpers.getStep3Metrics(makeFullList());

  assert.equal(metrics.included.length, 4);
  assert.equal(metrics.packed.length, 1);
  assert.equal(metrics.criticalIncluded.length, 3);
  assert.equal(metrics.criticalPacked.length, 1);
  assert.equal(metrics.criticalMissing.length, 2);
  assert.ok(metrics.criticalMissing.some((item) => item.id === 'Tie'));
});

test('suggested extras are grouped by valid categories and fallback to Misc', () => {
  const state = makeBaseState();
  state.addOnsSuggestions = [
    { id: 'c-umbrella', added: false },
    { id: 'Unknown Thing', added: false }
  ];

  const helpers = makeHelpers(state);
  const extrasByCat = helpers.getSuggestedExtrasByCategory(makeFullList());

  assert.ok(Array.isArray(extrasByCat.Clothing));
  assert.equal(extrasByCat.Clothing[0].id, 'c-umbrella');
  assert.ok(Array.isArray(extrasByCat.Misc));
  assert.equal(extrasByCat.Misc[0].id, 'Unknown Thing');
});

test('ensureAddOnItemExists adds known definitions and generic fallback', () => {
  const state = makeBaseState();
  const helpers = makeHelpers(state);
  const fullList = makeFullList();

  helpers.ensureAddOnItemExists('s-laundry-bag', fullList);
  helpers.ensureAddOnItemExists('Custom One-Off', fullList);

  assert.ok(state.customItems.some((item) => item.id === 's-laundry-bag' && item.category === 'Trip Suggestions'));
  assert.ok(state.customItems.some((item) => item.id === 'Custom One-Off' && item.category === 'Misc'));
});

test('syncStep3State updates critical ids, clothing plan, add-on suggestions, and summary counts', () => {
  const state = makeBaseState();
  const helpers = makeHelpers(state);
  const fullList = makeFullList();

  helpers.syncStep3State(fullList);

  assert.ok(state.criticalItems.includes('Tie'));
  assert.deepEqual(state.clothingPlan.recommended, ['c-undershirt']);
  assert.ok(state.addOnsSuggestions.some((item) => item.id === 'c-umbrella'));
  assert.ok(state.addOnsSuggestions.some((item) => item.id === 's-laundry-bag'));
  assert.equal(state.summaryCounts.criticalIncluded, 3);
  assert.equal(state.summaryCounts.criticalMissing, 0);
});
