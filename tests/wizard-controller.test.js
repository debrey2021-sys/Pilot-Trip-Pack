import test from 'node:test';
import assert from 'node:assert/strict';
import { createWizardController } from '../src/ui/wizard-controller.js';

function createState() {
  return {
    step: 1,
    step3Tab: 'configure',
    configureStep: 1,
    filterMode: 'all',
    showPacked: true,
    packCatsOpen: { Clothing: true },
    packGroupOpen: { Clothing: true },
    packViewInit: false,
    tripLength: 3,
    overnights: [],
    gear: {},
    lastSavedAt: null
  };
}

function harness(overrides = {}) {
  const state = overrides.state || createState();
  const calls = {
    clearValidationBanner: 0,
    updateUI: 0,
    handleStepEnter: [],
    scrollToTool: 0,
    renderStep3: 0,
    persistState: 0,
    generateSummary: 0,
    resetToDefaults: 0,
    ensureGearDefaults: 0,
    setTripLengthInputValue: [],
    regenerateOvernights: [],
    renderOvernights: 0,
    safeRenderPlanCards: 0,
    persistStateImmediate: 0,
    applyStateSnapshot: 0,
    setHasSavedState: [],
    loadState: 0,
    validateStep: []
  };

  const deps = {
    state,
    allowedSteps: [1, 2, 3, 4],
    validateStep: (step) => {
      calls.validateStep.push(step);
      return overrides.validateResult ?? true;
    },
    clearValidationBanner: () => { calls.clearValidationBanner += 1; },
    updateUI: () => { calls.updateUI += 1; },
    handleStepEnter: (step) => { calls.handleStepEnter.push(step); },
    scrollToTool: () => { calls.scrollToTool += 1; },
    getConfigureSteps: () => overrides.configureSteps || [{ key: 'a' }, { key: 'b' }, { key: 'c' }],
    getFullGearList: () => [],
    renderStep3: () => { calls.renderStep3 += 1; },
    persistState: () => { calls.persistState += 1; },
    generateSummary: () => { calls.generateSummary += 1; },
    resetToDefaults: () => { calls.resetToDefaults += 1; },
    ensureGearDefaults: () => { calls.ensureGearDefaults += 1; },
    setTripLengthInputValue: (value) => { calls.setTripLengthInputValue.push(value); },
    regenerateOvernights: (len) => { calls.regenerateOvernights.push(len); },
    renderOvernights: () => { calls.renderOvernights += 1; },
    safeRenderPlanCards: () => { calls.safeRenderPlanCards += 1; },
    persistStateImmediate: () => { calls.persistStateImmediate += 1; },
    loadState: () => {
      calls.loadState += 1;
      return overrides.loadStateResult || { hasSavedState: false };
    },
    applyStateSnapshot: (next) => {
      calls.applyStateSnapshot += 1;
      Object.keys(state).forEach((key) => delete state[key]);
      Object.assign(state, next);
    },
    setHasSavedState: (value) => { calls.setHasSavedState.push(value); },
    normalizeWizardState: () => ({})
  };

  const controller = createWizardController(deps);
  return { controller, state, calls };
}

test('nextStep advances from step 1 to step 2 when valid', () => {
  const { controller, state, calls } = harness();

  controller.nextStep();

  assert.equal(state.step, 2);
  assert.deepEqual(calls.validateStep, [1]);
  assert.equal(calls.updateUI, 1);
  assert.deepEqual(calls.handleStepEnter, [2]);
  assert.equal(calls.scrollToTool, 1);
});

test('nextStep on step 3 configure increments configureStep when below max', () => {
  const state = createState();
  state.step = 3;
  state.step3Tab = 'configure';
  state.configureStep = 1;
  const { controller, calls } = harness({ state, configureSteps: [{ key: 'a' }, { key: 'b' }] });

  controller.nextStep();

  assert.equal(state.configureStep, 2);
  assert.equal(state.step3Tab, 'configure');
  assert.equal(calls.renderStep3, 1);
  assert.equal(calls.persistState, 1);
});

test('nextStep on last configure step enters pack mode and resets pack-state toggles', () => {
  const state = createState();
  state.step = 3;
  state.step3Tab = 'configure';
  state.configureStep = 2;
  const { controller } = harness({ state, configureSteps: [{ key: 'a' }, { key: 'b' }] });

  controller.nextStep();

  assert.equal(state.step3Tab, 'pack');
  assert.equal(state.filterMode, 'missing');
  assert.equal(state.showPacked, false);
  assert.deepEqual(state.packCatsOpen, {});
  assert.deepEqual(state.packGroupOpen, {});
  assert.equal(state.packViewInit, true);
});

test('prevStep on step 3 review returns to pack tab', () => {
  const state = createState();
  state.step = 3;
  state.step3Tab = 'review';
  const { controller, calls } = harness({ state });

  controller.prevStep();

  assert.equal(state.step3Tab, 'pack');
  assert.equal(calls.renderStep3, 1);
  assert.equal(calls.persistState, 1);
});

test('nextStep on step 3 review triggers summary generation', () => {
  const state = createState();
  state.step = 3;
  state.step3Tab = 'review';
  const { controller, calls } = harness({ state });

  controller.nextStep();

  assert.equal(calls.generateSummary, 1);
  assert.equal(state.step, 3);
});

test('startNewBrief resets flow and persists immediately', () => {
  const { controller, state, calls } = harness();

  controller.startNewBrief();

  assert.equal(calls.resetToDefaults, 1);
  assert.equal(calls.ensureGearDefaults, 1);
  assert.deepEqual(calls.setTripLengthInputValue, [state.tripLength]);
  assert.deepEqual(calls.regenerateOvernights, [state.tripLength]);
  assert.equal(calls.safeRenderPlanCards, 1);
  assert.equal(calls.persistStateImmediate, 1);
  assert.equal(state.step, 1);
});

test('resumeBrief returns false when no saved state exists', () => {
  const { controller, calls } = harness({
    loadStateResult: { hasSavedState: false }
  });

  const resumed = controller.resumeBrief();

  assert.equal(resumed, false);
  assert.equal(calls.applyStateSnapshot, 0);
});

test('resumeBrief hydrates state and re-enters active step', () => {
  const { controller, calls, state } = harness({
    loadStateResult: {
      hasSavedState: true,
      state: {
        ...createState(),
        step: 2,
        tripLength: 5,
        overnights: [{ date: '2026-02-01', aptCode: 'JFK' }]
      }
    }
  });

  const resumed = controller.resumeBrief();

  assert.equal(resumed, true);
  assert.equal(calls.applyStateSnapshot, 1);
  assert.deepEqual(calls.setHasSavedState, [true]);
  assert.deepEqual(calls.setTripLengthInputValue, [5]);
  assert.equal(calls.renderOvernights, 1);
  assert.equal(calls.updateUI, 1);
  assert.deepEqual(calls.handleStepEnter, [2]);
  assert.equal(calls.scrollToTool, 1);
  assert.equal(state.step, 2);
});
