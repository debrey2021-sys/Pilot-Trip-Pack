import { test, expect } from '@playwright/test';

async function isSummaryStepActive(page) {
  return page.locator('#step-summary').evaluate((el) => (
    !el.classList.contains('hidden')
  ));
}

test('user can complete wizard and reach summary', async ({ page }) => {
  const browserConsoleErrors = [];
  const pageErrors = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') browserConsoleErrors.push(msg.text());
  });
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
  });

  await page.goto('/');

  await page.getByRole('button', { name: /start briefing|start trip briefing/i }).first().click();

  await page.selectOption('#tripLength', '2');
  const codeInput = page.locator('.ov-code').first();
  await codeInput.fill('JFK');
  await codeInput.blur();

  await page.click('#nextBtn');
  await expect(page.locator('#step-2')).not.toHaveClass(/hidden/);

  await page.click('#nextBtn');
  await expect(page.locator('#step-3')).not.toHaveClass(/hidden/);

  for (let i = 0; i < 12; i += 1) {
    if (await isSummaryStepActive(page)) break;
    await page.evaluate(() => window.wizardController.nextStep());
    await page.waitForTimeout(80);
  }

  await expect.poll(async () => isSummaryStepActive(page)).toBe(true);
  await expect(page.locator('#summary-content')).toContainText('Packing Checklist');
  expect(browserConsoleErrors, `Browser console errors:\n${browserConsoleErrors.join('\n')}`).toEqual([]);
  expect(pageErrors, `Unhandled page errors:\n${pageErrors.join('\n')}`).toEqual([]);
});
