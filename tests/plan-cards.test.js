import test from 'node:test';
import assert from 'node:assert/strict';
import { renderWizardCard, renderImpactPreview } from '../src/ui/plan-cards.js';

test('renderWizardCard renders optional card state and toggle', () => {
  const html = renderWizardCard({
    id: 'workout',
    icon: '<path />',
    title: 'Workout',
    helper: 'Helper copy',
    optional: true,
    enabled: true,
    summaryChips: ['2 sessions'],
    content: '<div>content</div>',
    expanded: true
  });

  assert.match(html, /id="card-workout"/);
  assert.match(html, /Workout toggle/);
  assert.match(html, /status-on/);
  assert.match(html, /2 sessions/);
  assert.match(html, /is-expanded/);
});

test('renderWizardCard shows disabled note when optional module is off', () => {
  const html = renderWizardCard({
    id: 'commute',
    icon: '<path />',
    title: 'Commute',
    helper: 'Helper copy',
    optional: true,
    enabled: false,
    summaryChips: [],
    content: '<div>content</div>',
    expanded: false
  });

  assert.match(html, /is-disabled/);
  assert.match(html, /Enable this module to customize selections/);
  assert.match(html, /status-off/);
});

test('renderImpactPreview truncates to five non-empty items', () => {
  const html = renderImpactPreview(['a', '', 'b', 'c', 'd', 'e', 'f']);
  const matches = html.match(/class="impact-item"/g) || [];
  assert.equal(matches.length, 5);
  assert.match(html, />a</);
  assert.match(html, />e</);
  assert.doesNotMatch(html, />f</);
});
