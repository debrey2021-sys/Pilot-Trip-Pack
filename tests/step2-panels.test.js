import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getPrimaryActivityMode,
  renderStep2AdvancedExposurePanel,
  renderStep2ActivityPanel,
  renderStep2PackingPanel,
  renderStep2LaundryPanel,
  renderStep2CommutePanel
} from '../src/ui/step2-panels.js';

function baseState() {
  return {
    workout: { planned: true, sessions: 2, rewear: 'Sometimes' },
    outdoor: { planned: true, exposureLevel: 'Moderate', conditions: ['rain'] },
    commute: { planned: true, beforeDays: 1, afterDays: 1 },
    packStyle: 'Normal',
    laundryEnabled: true,
    step2AdvancedOpen: true
  };
}

test('getPrimaryActivityMode resolves combinations', () => {
  assert.equal(getPrimaryActivityMode(baseState()), 'both');
  assert.equal(getPrimaryActivityMode({ ...baseState(), outdoor: { planned: false } }), 'workout');
  assert.equal(getPrimaryActivityMode({ ...baseState(), workout: { planned: false }, outdoor: { planned: true } }), 'outdoor');
  assert.equal(getPrimaryActivityMode({ ...baseState(), workout: { planned: false }, outdoor: { planned: false } }), 'none');
});

test('renderStep2AdvancedExposurePanel renders selected chips', () => {
  const html = renderStep2AdvancedExposurePanel({
    state: baseState(),
    exposureOptions: [{ id: 'rain', label: 'Rain likely' }, { id: 'cold', label: 'Cold mornings' }],
    getIcon: () => '<svg></svg>'
  });
  assert.match(html, /Outside Exposure/);
  assert.match(html, /toggleExposureCondition\('rain'\)/);
  assert.match(html, /is-selected/);
});

test('renderStep2ActivityPanel includes focus summary and advanced panel', () => {
  const html = renderStep2ActivityPanel({
    state: baseState(),
    mode: 'both',
    focusSummary: 'Run • Weights',
    conditionsSummary: 'Rain likely',
    advancedExposurePanel: '<div id="advanced-panel"></div>'
  });
  assert.match(html, /Activity Profile/);
  assert.match(html, /Workout focus: Run • Weights/);
  assert.match(html, /Advanced Weather Adjustments/);
  assert.match(html, /id="advanced-panel"/);
});

test('renderStep2PackingPanel includes multiplier and pack style', () => {
  const html = renderStep2PackingPanel({
    state: baseState(),
    basicsMultiplier: 1.05,
    impactPreview: (items) => `<div>${items.join('|')}</div>`
  });
  assert.match(html, /Packing Strategy/);
  assert.match(html, /Pack style: Normal/);
  assert.match(html, /Basics multiplier: 1.05x/);
});

test('renderStep2LaundryPanel reflects enabled/disabled copy', () => {
  const onHtml = renderStep2LaundryPanel({ state: baseState() });
  const offHtml = renderStep2LaundryPanel({ state: { ...baseState(), laundryEnabled: false } });
  assert.match(onHtml, /Laundry enabled for this trip/);
  assert.match(offHtml, /Laundry disabled for this trip/);
});

test('renderStep2CommutePanel renders commute controls and summary', () => {
  const html = renderStep2CommutePanel({ state: baseState(), commuteDays: 2 });
  assert.match(html, /Commute Buffer/);
  assert.match(html, /\+2 days selected/);
  assert.match(html, /updateCommuteDays\('before', -1\)/);
});
