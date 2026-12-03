// Regressions found by the 2026-12-03 visual audit before the Teacher Studio deploy.
import { expect, test, type Locator } from '@playwright/test';
import { apiCall, navigateSection, openFaculty, openHome, resetDemo, teacherToken } from './support/helpers';

// The faculty guest is shared: put its rooms back to the showcase so these tests do not depend on run order.
test.beforeEach(async () => {
  expect((await apiCall(await teacherToken(), '/demo/reset', { method: 'POST' })).status).toBe(200);
});

/** Contrast of the element's own text colour against the darkest shared navy of the game panels. */
async function contrastOnNavy(el: Locator) {
  return el.evaluate((node) => {
    const rgb = getComputedStyle(node).color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
    const lum = (c: number[]) => c.map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0);
    return (lum(rgb) + 0.05) / (lum([7, 27, 46]) + 0.05);
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test.beforeEach(async ({ page }) => { await resetDemo(page); });

  test('the countdown of a teacher room stays inside the player header, above the progress bar', async ({ page }) => {
    await navigateSection(page, 'Teacher rooms');
    await page.getByRole('button', { name: 'Enter the room' }).first().click();
    const timer = (await page.locator('.room-player .timer').boundingBox())!;
    const header = (await page.locator('.room-player-top').boundingBox())!;
    const steps = (await page.locator('.room-steps').boundingBox())!;
    expect(timer.y + timer.height).toBeLessThanOrEqual(header.y + header.height);
    expect(timer.y + timer.height).toBeLessThanOrEqual(steps.y);
    expect(await contrastOnNavy(page.locator('.room-player .back-button'))).toBeGreaterThanOrEqual(4.5);
  });
});

test('the French laboratory map names every laboratory in French', async ({ page }) => {
  await page.goto('/?lang=fr');
  await navigateSection(page, 'Carte des laboratoires');
  await expect(page.locator('.lab-card h2').first()).toBeVisible();
  const names = await page.locator('.lab-card h2').allInnerTexts();
  expect(names.filter((name) => /Blood Bank|Molecular|Quality/.test(name))).toEqual([]);
});

test('faculty secondary text and actions are readable on the dark theme', async ({ page }) => {
  await openHome(page);
  await openFaculty(page);
  await navigateSection(page, 'Student detail');
  await expect(page.locator('.profile-card h2')).toBeVisible();
  for (const line of await page.locator('.profile-card p').all()) expect(await contrastOnNavy(line), await line.innerText()).toBeGreaterThanOrEqual(4.5);
  await navigateSection(page, 'Content review');
  expect(await contrastOnNavy(page.locator('.content-actions button').first())).toBeGreaterThanOrEqual(4.5);
  await navigateSection(page, 'Teacher Studio');
  await page.locator('.studio-card', { hasText: 'frottis' }).getByRole('button', { name: 'Results' }).click();
  await expect(page.locator('.results-kpis')).toBeVisible();
  expect(await contrastOnNavy(page.locator('.back-button').first())).toBeGreaterThanOrEqual(4.5);
});
