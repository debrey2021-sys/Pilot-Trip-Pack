import test from 'node:test';
import assert from 'node:assert/strict';
import { registerStep1Actions } from '../src/ui/step1-actions.js';

function createHarness(overrides = {}) {
  const state = overrides.state || {
    tripLength: 3,
    overnights: []
  };

  const calls = {
    regenerate: [],
    addOvernight: 0,
    renderOvernights: 0,
    persist: 0,
    closeAutocompleteTargets: [],
    removeOvernightAtIndex: 0,
    setOvernightCodeAtIndex: 0
  };

  const handlers = {};
  const tripLengthEl = {
    value: '',
    addEventListener(event, fn) {
      handlers.tripLengthChange = event === 'change' ? fn : handlers.tripLengthChange;
    }
  };
  const addOvernightBtn = {
    addEventListener(event, fn) {
      handlers.addOvernightClick = event === 'click' ? fn : handlers.addOvernightClick;
    }
  };

  const documentRef = {
    getElementById(id) {
      if (id === 'tripLength') return tripLengthEl;
      if (id === 'addOvernightBtn') return addOvernightBtn;
      return null;
    },
    addEventListener(event, fn) {
      handlers.docClick = event === 'click' ? fn : handlers.docClick;
    }
  };

  const windowRef = {};

  registerStep1Actions({
    state,
    persistState: () => { calls.persist += 1; },
    regenerateOvernights: (len) => { calls.regenerate.push(len); },
    addOvernight: () => { calls.addOvernight += 1; },
    renderOvernights: () => { calls.renderOvernights += 1; },
    removeOvernightAtIndex: (list, idx) => {
      calls.removeOvernightAtIndex += 1;
      return list.filter((_, i) => i !== idx);
    },
    setOvernightCodeAtIndex: (list, idx, code) => {
      calls.setOvernightCodeAtIndex += 1;
      return list.map((item, i) => (i === idx ? { ...item, aptCode: code } : item));
    },
    overnightsController: {
      closeAutocomplete: (target) => {
        calls.closeAutocompleteTargets.push(target);
      }
    },
    documentRef,
    windowRef
  });

  return { state, calls, handlers, tripLengthEl, windowRef };
}

test('registerStep1Actions initializes trip length and regenerates when no overnights exist', () => {
  const { tripLengthEl, calls } = createHarness({
    state: { tripLength: 4, overnights: [] }
  });

  assert.equal(tripLengthEl.value, 4);
  assert.deepEqual(calls.regenerate, [4]);
  assert.equal(calls.renderOvernights, 0);
});

test('registerStep1Actions renders existing overnights instead of regenerating', () => {
  const { calls } = createHarness({
    state: {
      tripLength: 3,
      overnights: [{ date: '2026-02-01', aptCode: 'JFK' }]
    }
  });

  assert.deepEqual(calls.regenerate, []);
  assert.equal(calls.renderOvernights, 1);
});

test('tripLength change updates state, regenerates overnights, and persists', () => {
  const { state, handlers, calls } = createHarness();

  handlers.tripLengthChange({ target: { value: '6' } });

  assert.equal(state.tripLength, 6);
  assert.deepEqual(calls.regenerate, [3, 6]);
  assert.equal(calls.persist, 1);
});

test('window removeOvernight and selectApt handlers mutate and persist', () => {
  const initial = [
    { date: '2026-02-01', aptCode: 'JFK' },
    { date: '2026-02-02', aptCode: 'LAX' }
  ];
  const { state, calls, windowRef } = createHarness({
    state: { tripLength: 2, overnights: initial }
  });

  windowRef.selectApt(0, 'SFO');
  assert.equal(state.overnights[0].aptCode, 'SFO');

  windowRef.removeOvernight(1);
  assert.equal(state.overnights.length, 1);
  assert.equal(calls.setOvernightCodeAtIndex, 1);
  assert.equal(calls.removeOvernightAtIndex, 1);
  assert.equal(calls.persist, 2);
  assert.equal(calls.renderOvernights, 3);
});

test('document click forwards target to closeAutocomplete', () => {
  const { calls, handlers } = createHarness();
  const target = { id: 'outside' };

  handlers.docClick({ target });

  assert.deepEqual(calls.closeAutocompleteTargets, [target]);
});

test('addOvernight button triggers injected addOvernight callback', () => {
  const { calls, handlers } = createHarness();

  handlers.addOvernightClick();

  assert.equal(calls.addOvernight, 1);
});
