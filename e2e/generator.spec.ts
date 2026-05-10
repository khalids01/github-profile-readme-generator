import { expect, test } from '@playwright/test';

test('user can generate and preview readme', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Name').fill('Khalid');
  await page.getByLabel('Tagline').fill('Building useful OSS tools');

  await expect(page.getByRole('heading', { name: 'README Preview' })).toBeVisible();
  await expect(page.getByText("Hi, I'm Khalid")).toBeVisible();
});
