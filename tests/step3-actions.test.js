import test from 'node:test';
import assert from 'node:assert/strict';
import {
  packIncludedByCategory,
  packAllCriticalIncluded,
  includeAllMissing,
  bulkSetCategoryIncluded,
  includeAllCritical
} from '../src/logic/step3-actions.js';

function makeState() {
  return {
    gear: {
      Tie: true,
      'ID / Passport': true,
      Laptop: false,
      Toothbrush: false
    },
    packedItems: {
      Tie: false,
      'ID / Passport': true
    }
  };
}

function makeList() {
  return [
    { id: 'Tie', category: 'Flight Gear', isCritical: true },
    { id: 'ID / Passport', category: 'Flight Gear', isCritical: true },
    { id: 'Laptop', category: 'Tech & EFB', isCritical: true },
    { id: 'Toothbrush', category: 'Toiletries', isCritical: false }
  ];
}

test('packIncludedByCategory only packs items included in that category', () => {
  const state = makeState();
  const changed = packIncludedByCategory(state, makeList(), 'Flight Gear');
  assert.equal(changed, 1);
  assert.equal(state.packedItems.Tie, true);
  assert.equal(state.packedItems['ID / Passport'], true);
  assert.equal(state.packedItems.Laptop, undefined);
});

test('packAllCriticalIncluded packs only critical items currently included', () => {
  const state = makeState();
  const changed = packAllCriticalIncluded(state, makeList());
  assert.equal(changed, 1);
  assert.equal(state.packedItems.Tie, true);
  assert.equal(state.packedItems['ID / Passport'], true);
  assert.equal(state.packedItems.Laptop, undefined);
});

test('includeAllMissing includes every currently excluded item', () => {
  const state = makeState();
  const changed = includeAllMissing(state, makeList());
  assert.equal(changed, 2);
  assert.equal(state.gear.Laptop, true);
  assert.equal(state.gear.Toothbrush, true);
});

test('bulkSetCategoryIncluded toggles only target category items', () => {
  const state = makeState();
  const changed = bulkSetCategoryIncluded(state, makeList(), 'Flight Gear', false);
  assert.equal(changed, 2);
  assert.equal(state.gear.Tie, false);
  assert.equal(state.gear['ID / Passport'], false);
  assert.equal(state.gear.Laptop, false);
});

test('includeAllCritical includes all critical ids including Tie', () => {
  const state = makeState();
  const changed = includeAllCritical(state, makeList());
  assert.equal(changed, 1);
  assert.equal(state.gear.Tie, true);
  assert.equal(state.gear['ID / Passport'], true);
  assert.equal(state.gear.Laptop, true);
});
