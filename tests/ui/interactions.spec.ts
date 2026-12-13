import path from 'node:path';
import { PATIENT_TITLES } from '../../config/constants.js';
import { expect, test } from '../../fixtures/openemr.fixtures.js';

test.describe('P1 - UI Interactions (Dropdowns, Tabs, File Upload) @p1 @regression @interactions', () => {
  test('INT-001: Title dropdown options and selection in Patient New/Search', async ({
    authenticatedShell,
  }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    await expect(newSearchPage.titleSelect).toBeVisible();
    await expect(newSearchPage.titleSelect.locator('option')).toHaveText([...PATIENT_TITLES]);

    await newSearchPage.titleSelect.selectOption({ label: 'Mr.' });
    await expect(newSearchPage.titleSelect.locator('option:checked')).toHaveText('Mr.');

    await newSearchPage.titleSelect.selectOption({ label: 'Dr.' });
    await expect(newSearchPage.titleSelect.locator('option:checked')).toHaveText('Dr.');

    await newSearchPage.titleSelect.selectOption({ label: 'Unassigned' });
    await expect(newSearchPage.titleSelect.locator('option:checked')).toHaveText('Unassigned');
  });

  test('INT-002: Multi-tab login window handling', async ({ loginPage, context, page }) => {
    await loginPage.open();

    const newTabPromise = context.waitForEvent('page');
    await page.evaluate((url) => {
      window.open(url, '_blank');
    }, page.url());

    const newTab = await newTabPromise;
    await newTab.waitForLoadState('domcontentloaded');

    await expect(newTab.getByRole('textbox', { name: 'Username' })).toBeVisible();
    await expect(newTab).toHaveURL(/openemr/);

    await newTab.close();
    await expect(loginPage.usernameInput).toBeVisible();
  });

  test('INT-003: File input selection and content verification', async ({ page }) => {
    await page.setContent(`
      <h1>File Upload Verification</h1>
      <input type="file" id="fileUpload" aria-label="Upload Document" />
    `);

    const sampleFilePath = path.join(process.cwd(), 'test-data', 'sample.txt');
    const fileInput = page.getByLabel('Upload Document');

    await fileInput.setInputFiles(sampleFilePath);
    await expect(fileInput).toHaveValue(/sample\.txt/);

    const uploaded = await fileInput.evaluate(async (el) => {
      const file = (el as HTMLInputElement).files?.[0];
      if (!file) {
        return { name: '', content: '' };
      }
      return { name: file.name, content: await file.text() };
    });

    expect(uploaded.name).toBe('sample.txt');
    expect(uploaded.content).toContain('ChildServe QA Automation');
  });
});
