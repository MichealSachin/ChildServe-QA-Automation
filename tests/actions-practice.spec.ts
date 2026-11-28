
import { test, expect } from '@playwright/test';

test('Practice Playwright fill and click actions', async ({ page }) => {
  await page.goto('https://eleven.openemr.io/openemr', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });

  const usernameField = page.getByRole('textbox', {
    name: 'Username',
  });

  await usernameField.fill('admin');

  await expect(usernameField).toHaveValue('admin');

  await page.getByLabel('Password').fill('pass');

  await page.getByRole('button', { name: 'Login' }).click();

  await expect(
    page.getByRole('button', { name: 'Patient' })
  ).toBeVisible();
});
