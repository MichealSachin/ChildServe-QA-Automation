
import { test, expect } from '@playwright/test';

test('Practice checkbox check and uncheck', async ({ page }) => {
  await page.setContent(`
    <label>
      <input type="checkbox" id="active">
      Active
    </label>
  `);

  const activeCheckbox = page.getByLabel('Active');

  await expect(activeCheckbox).toBeVisible();

  await expect(activeCheckbox).not.toBeChecked();

  await activeCheckbox.check();

  await expect(activeCheckbox).toBeChecked();

  await activeCheckbox.uncheck();

  await expect(activeCheckbox).not.toBeChecked();
});
