import test from 'node:test';
import assert from 'node:assert/strict';
import { registerStep3Actions } from '../src/ui/step3-actions-registry.js';

function createState() {
  return {
    filterMode: 'all',
    showPacked: true,
    packCatsOpen: { Clothing: true },
    packGroupOpen: { Clothing: true },
    packViewInit: false,
    step3Tab: 'configure',
    configureStep: 1,
    configureSearchTerm: '',
    step3ShowAllByCat: {},
    reviewSectionsOpen: {},
    step3SidebarOpen: true,
    step3MoreActionsOpen: false,
    addingItemTo: null,
    customItems: [],
    addOnsSuggestions: [],
    gear: {},
    packedItems: {},
    gearQuantities: {},
    gearUserAdjusted: {},
    gearCatsOpen: {},
    clothingPlan: { recommended: [], applied: false }
  };
}

function register(overrides = {}) {
  const state = overrides.state || createState();
  const calls = {
    renderStep3: 0,
    renderChecklistCategories: 0,
    renderSidebar: 0,
    persistState: 0,
    includeAllCritical: 0,
    packAllCriticalIncluded: 0
  };

  const windowRef = {};
  const documentRef = overrides.documentRef || { getElementById: () => null };

  registerStep3Actions({
    state,
    persistState: () => { calls.persistState += 1; },
    renderStep3: () => { calls.renderStep3 += 1; },
    renderChecklistCategories: () => { calls.renderChecklistCategories += 1; },
    renderSidebar: () => { calls.renderSidebar += 1; },
    getFullGearList: () => [],
    getConfigureSteps: () => [{ key: 'core' }, { key: 'extra' }],
    buildPackPlan: () => ({ clothingItems: [], quantitiesById: {} }),
    getStep3Categories: () => ['Clothing', 'Flight Gear'],
    ensureAddOnItemExists: () => {},
    resolveItemMetaById: () => null,
    packIncludedByCategory: () => {},
    packAllCriticalIncluded: () => { calls.packAllCriticalIncluded += 1; },
    includeAllMissing: () => {},
    bulkSetCategoryIncluded: () => {},
    includeAllCritical: () => { calls.includeAllCritical += 1; },
    PACK_ITEM_DEFS: {},
    GEAR_DATA: { Misc: [] },
    getWorkoutOutfitCount: () => 2,
    documentRef,
    windowRef,
    confirmFn: overrides.confirmFn || (() => true),
    nowFn: overrides.nowFn || (() => 1700000000000),
    setTimeoutFn: overrides.setTimeoutFn || ((fn) => fn())
  });

  return { state, calls, windowRef };
}

test('setStep3Tab(pack) resets pack view controls', () => {
  const { state, calls, windowRef } = register();

  windowRef.setStep3Tab('pack');

  assert.equal(state.step3Tab, 'pack');
  assert.equal(state.filterMode, 'missing');
  assert.equal(state.showPacked, false);
  assert.deepEqual(state.packCatsOpen, {});
  assert.deepEqual(state.packGroupOpen, {});
  assert.equal(state.packViewInit, true);
  assert.equal(calls.renderStep3, 1);
  assert.equal(calls.persistState, 1);
});

test('packAllCriticalStep3 does not mutate when confirm is canceled', () => {
  const { calls, windowRef } = register({ confirmFn: () => false });

  windowRef.packAllCriticalStep3();

  assert.equal(calls.packAllCriticalIncluded, 0);
});

test('checkAllCritical delegates includeAllCritical and re-renders', () => {
  const { calls, windowRef } = register();

  windowRef.checkAllCritical();

  assert.equal(calls.includeAllCritical, 1);
  assert.equal(calls.renderStep3, 1);
  assert.equal(calls.persistState, 1);
});

test('addCustomAddOn creates a custom misc item and clears input', () => {
  const input = { value: '  Travel Pillow  ' };
  const { state, windowRef } = register({
    documentRef: {
      getElementById(id) {
        return id === 'addonCustomInput' ? input : null;
      }
    },
    nowFn: () => 42
  });

  windowRef.addCustomAddOn();

  assert.equal(state.customItems.length, 1);
  assert.deepEqual(state.customItems[0], {
    id: 'custom-addon-42',
    label: 'Travel Pillow',
    category: 'Misc',
    isCritical: false
  });
  assert.equal(state.gear['custom-addon-42'], true);
  assert.equal(input.value, '');
});

test('saveNewItem stores custom checklist item and closes add mode', () => {
  const nameInput = { value: '  Backup socks  ' };
  const critInput = { checked: true };
  const { state, windowRef } = register({
    state: { ...createState(), addingItemTo: 'Clothing' },
    documentRef: {
      getElementById(id) {
        if (id === 'newItemName') return nameInput;
        if (id === 'newItemCrit') return critInput;
        return null;
      }
    },
    nowFn: () => 100
  });

  windowRef.saveNewItem();

  assert.equal(state.customItems.length, 1);
  assert.deepEqual(state.customItems[0], {
    id: 'custom-100',
    label: 'Backup socks',
    category: 'Clothing',
    isCritical: true
  });
  assert.equal(state.gear['custom-100'], true);
  assert.equal(state.addingItemTo, null);
});
