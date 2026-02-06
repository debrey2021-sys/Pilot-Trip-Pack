import test from 'node:test';
import assert from 'node:assert/strict';
import { migrateLegacyGearState } from '../src/logic/gear-migrations.js';

test('migrates Tie (Optional) keys in gear and packedItems to Tie', () => {
  const state = {
    gear: { 'Tie (Optional)': true },
    packedItems: { 'Tie (Optional)': false },
    gearQuantities: {},
    gearUserAdjusted: {}
  };

  migrateLegacyGearState(state);

  assert.equal(state.gear.Tie, true);
  assert.equal(state.packedItems.Tie, false);
  assert.equal(state.gear['Tie (Optional)'], undefined);
  assert.equal(state.packedItems['Tie (Optional)'], undefined);
});

test('migrates uniform-set and gym-clothes legacy quantity keys', () => {
  const state = {
    gear: { 'c-uniform-sets': true, 'c-gym-clothes': true },
    packedItems: {},
    gearQuantities: { 'c-uniform-sets': 3, 'c-gym-clothes': 2 },
    gearUserAdjusted: { 'c-uniform-sets': true }
  };

  migrateLegacyGearState(state);

  assert.equal(state.gearQuantities['c-uniform-pants'], 3);
  assert.equal(state.gear['c-uniform-pants'], true);
  assert.equal(state.gearQuantities['c-gym-shirt'], 2);
  assert.equal(state.gearQuantities['c-gym-shorts'], 2);
  assert.equal(state.gearQuantities['c-gym-underwear'], 2);
  assert.equal(state.gear['c-uniform-sets'], undefined);
  assert.equal(state.gearQuantities['c-gym-clothes'], undefined);
});
