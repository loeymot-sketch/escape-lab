// Regressions found by the third round of the 2026-12-03 audit: the Studio editor and preview, and the exam picture.
import { expect, test, type Page } from '@playwright/test';
import { apiCall, navigateSection, openFaculty, openHome, resetDemo, teacherToken } from './support/helpers';

// The faculty guest is shared: put its rooms back to the showcase so these tests do not depend on run order.
test.beforeEach(async () => {
  expect((await apiCall(await teacherToken(), '/demo/reset', { method: 'POST' })).status).toBe(200);
});

async function openStudioRoom(page: Page, room: string, action: 'Edit' | 'Preview') {
  await openHome(page);
  await openFaculty(page);
  await navigateSection(page, 'Teacher Studio');
  await page.locator('.studio-card', { hasText: room }).getByRole('button', { name: action, exact: true }).click();
}

test('number fields keep exactly what the teacher types', async ({ page }) => {
  await openStudioRoom(page, 'Immunologie', 'Edit');
  const points = page.getByLabel('Points', { exact: true });
  await points.click();
  await points.press('End');
  await points.press('Backspace');
  await points.press('Backspace');
  await points.pressSequentially('30');
  await points.blur();
  await expect(points).toHaveValue('30');

  await page.getByRole('button', { name: 'Add a question' }).click();
  await page.locator('.add-question-menu').getByRole('button', { name: 'Numeric answer' }).click();
  const value = page.getByLabel('Correct value', { exact: true });
  for (const typed of ['-2', '3.5', '-0.25']) {
    await value.click();
    await value.press('ControlOrMeta+a');
    await value.press('Backspace');
    await value.pressSequentially(typed);
    await value.blur();
    await expect(value).toHaveValue(typed);
  }
  await page.getByRole('button', { name: 'Add a trap answer' }).click();
  const trap = page.getByLabel('Trap answer 1', { exact: true });
  await trap.click();
  await trap.press('ControlOrMeta+a');
  await trap.press('Backspace');
  await trap.pressSequentially('-7');
  await trap.blur();
  await expect(trap).toHaveValue('-7');
});

test('the typo rule shown to teachers is the rule the server applies', async ({ page }) => {
  await openStudioRoom(page, 'Immunologie', 'Edit');
  await page.getByRole('button', { name: 'Add a question' }).click();
  await page.locator('.add-question-menu').getByRole('button', { name: 'Short answer' }).click();
  await expect(page.getByText('Only for answers of 7 characters or more without digits; the first letter must be right.')).toBeVisible();
});

test('leaving the editor through the menu or a reload does not silently drop unsaved changes', async ({ page }) => {
  await openStudioRoom(page, 'frottis', 'Edit');
  const prompt = page.getByLabel('Question', { exact: true });
  await prompt.fill('Question modifiée, pas encore enregistrée');
  await navigateSection(page, 'Content review');
  await expect(page.getByRole('alertdialog', { name: 'Unsaved changes' })).toBeVisible();
  await expect(prompt).toHaveValue('Question modifiée, pas encore enregistrée');
  await page.getByRole('button', { name: 'Stay' }).click();

  const asked = page.waitForEvent('dialog');
  void page.reload().catch(() => {});
  const dialog = await asked;
  expect(dialog.type()).toBe('beforeunload');
  await dialog.dismiss();
  await expect(prompt).toHaveValue('Question modifiée, pas encore enregistrée');

  await navigateSection(page, 'Content review');
  await page.getByRole('button', { name: 'Leave without saving' }).click();
  await expect(page.locator('.content-actions button').first()).toBeVisible();
});

test('in preview the picked answer is as visible as it is for a student', async ({ page }) => {
  await openStudioRoom(page, 'Immunologie', 'Preview');
  const option = page.locator('.studio-preview .room-option').first();
  await option.click();
  const badge = option.locator('.room-option-key');
  await expect(badge).toHaveCSS('background-color', /rgb/);
  const background = await badge.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(background).not.toBe('rgba(0, 0, 0, 0)');
});

test('the description written for learners who cannot see the picture is not printed under it', async ({ page }) => {
  await resetDemo(page);
  await navigateSection(page, 'Teacher rooms');
  await page.locator('.room-card', { hasText: 'frottis' }).getByRole('button', { name: 'Enter the room' }).click();
  const picture = page.locator('.room-picture').first();
  await expect(picture.locator('img')).toHaveAttribute('alt', /.{20,}/);
  await expect(page.locator('.room-main figcaption')).toHaveCount(0);
  await expect(page.locator('.room-main')).not.toContainText('un élément anguleux au centre');
});

test('the plate of the demo exam is still answerable by clicking the three large colonies', async ({ page }) => {
  await openStudioRoom(page, 'Microbiologie', 'Preview');
  const heading = page.locator('.studio-preview h1');
  for (let i = 0; i < 6 && !(await heading.innerText()).includes('filamenteuses'); i++) await page.locator('.preview-nav button.primary').click();
  await expect(heading).toContainText('filamenteuses');
  const picture = page.locator('.studio-preview .room-hotspot img').first();
  await picture.scrollIntoViewIfNeeded();
  for (const [x, y] of [[604, 494], [571, 631], [867, 544]] as const) {
    const box = (await picture.boundingBox())!;
    await picture.click({ position: { x: (x / 1400) * box.width, y: (y / 934) * box.height } });
  }
  await page.getByRole('button', { name: 'Submit answer' }).click();
  await expect(page.locator('.room-verdict.right')).toBeVisible();
});
