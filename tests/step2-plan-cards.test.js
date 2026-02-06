import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getActivePlanModules,
  getWeatherFlagLabels,
  renderStep2QuickInsights,
  renderStep2PlanCardsShell
} from '../src/ui/step2-plan-cards.js';

test('getActivePlanModules returns enabled module labels', () => {
  const modules = getActivePlanModules({
    workout: { planned: true },
    outdoor: { planned: false },
    commute: { planned: true }
  });
  assert.deepEqual(modules, ['Workout', 'Commute']);
});

test('getWeatherFlagLabels maps weather signals to labels', () => {
  const flags = getWeatherFlagLabels({ rain: true, cold: false, wind: true, hot: false });
  assert.deepEqual(flags, ['Rain', 'Wind']);
});

test('renderStep2QuickInsights renders notes and values', () => {
  const html = renderStep2QuickInsights({
    packStyle: 'Normal',
    laundryEnabled: true,
    activeModules: ['Workout'],
    workoutsLabel: '2 workout outfits',
    commuteDays: 1,
    weatherNote: 'Weather: Rain'
  });
  assert.match(html, /Normal Pack/);
  assert.match(html, /Laundry Plan/);
  assert.match(html, /2 workout outfits • \+1 commute day/);
  assert.match(html, /Weather: Rain/);
});

test('renderStep2PlanCardsShell composes section markup', () => {
  const html = renderStep2PlanCardsShell({
    quickInsights: '<div>quick</div>',
    activityPanel: '<section>a</section>',
    packingPanel: '<section>b</section>',
    laundryPanel: '<section>c</section>',
    commutePanel: '<section>d</section>'
  });
  assert.match(html, /plans-quickbar/);
  assert.match(html, /<section>a<\/section>/);
  assert.match(html, /<section>d<\/section>/);
});
