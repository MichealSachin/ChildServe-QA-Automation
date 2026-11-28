
import { test, expect } from '@playwright/test';

test('Practice dropdown selection', async ({ page }) => {
  await page.goto('https://eleven.openemr.io/openemr', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });

  const languageDropdown = page.getByRole('combobox');

  await expect(languageDropdown).toBeVisible();

  await languageDropdown.selectOption({
    label: 'English (Standard)',
  });

  await expect(
    languageDropdown.locator('option:checked')
  ).toHaveText('English (Standard)');
});