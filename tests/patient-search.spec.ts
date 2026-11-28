
import { test, expect } from '@playwright/test';

test('OpenEMR login page should display login fields', async ({ page }) => {
  await page.goto('https://eleven.openemr.io/openemr', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });

  await expect(page.getByRole('textbox', { name: 'Username' })).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('OpenEMR user should be able to login with valid credentials', async ({ page }) => {
  await page.goto('https://eleven.openemr.io/openemr', {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });

  const username = page.getByRole('textbox', { name: 'Username' });

  await expect(username).toBeVisible({ timeout: 15000 });
  await username.fill('admin');

  await page.getByLabel('Password').fill('pass');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page.getByRole('button', { name: 'Patient' })).toBeVisible({
    timeout: 15000,
  });
});