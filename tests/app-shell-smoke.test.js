import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const INDEX_HTML_PATH = new URL('../index.html', import.meta.url);

test('app shell includes core wizard anchors and module scripts', () => {
  const html = readFileSync(INDEX_HTML_PATH, 'utf8');

  assert.match(html, /id="tool-mount"/);
  assert.match(html, /id="wizard-shell"/);
  assert.match(html, /id="step-1"/);
  assert.match(html, /id="step-2"/);
  assert.match(html, /id="step-3"/);
  assert.match(html, /id="nextBtn"/);
  assert.match(html, /id="backBtn"/);
  assert.match(html, /id="tripLength"/);
  assert.match(html, /id="addOvernightBtn"/);
  assert.match(html, /id="summary-content"/);

  assert.match(html, /<script type="module" src="\/src\/main\.js"><\/script>/);
  assert.match(html, /<script type="module" src="\/src\/ui\/datepicker\.js"><\/script>/);
});
