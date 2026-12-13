import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { getActiveElementSnapshot } from '../../utils/testHelpers.js';

test.describe('P1 - Accessibility Smoke @p1 @regression @a11y', () => {
  test('A11Y-001: Login controls expose accessible names and safe keyboard traversal', async ({
    loginPage,
    page,
  }) => {
    await loginPage.open();

    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.languageSelect).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.acknowledgmentLink).toBeVisible();

    const startUrl = page.url();
    const visitedElements = new Set<string>();
    await loginPage.usernameInput.focus();

    for (let i = 0; i < 10; i++) {
      const snap = await getActiveElementSnapshot(page);
      expect(snap.tagName).not.toBe('');
      visitedElements.add(`${snap.tagName}:${snap.id || snap.name || snap.text}`);
      await page.keyboard.press('Tab');
      // Moving focus via Tab must never accidentally submit the login form
      expect(page.url()).toBe(startUrl);
    }

    // Must traverse multiple distinct controls (no keyboard trap)
    expect(visitedElements.size).toBeGreaterThanOrEqual(4);
  });

  test('A11Y-002: Patient form iframe semantics, aria-expanded, and checkbox states', async ({
    authenticatedShell,
  }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    await expect(newSearchPage.heading).toBeVisible();
    await expect(newSearchPage.titleSelect).toBeVisible();
    await expect(newSearchPage.firstNameInput).toBeVisible();
    await expect(newSearchPage.lastNameInput).toBeVisible();
    await expect(newSearchPage.searchButton).toBeVisible();
    await expect(newSearchPage.createPatientButton).toBeVisible();

    // Verify Contact expandable section expands and exposes aria-expanded="true"
    await newSearchPage.expandSection('Contact');
    await expect(newSearchPage.contactSectionButton).toHaveAttribute('aria-expanded', 'true');

    // Wait for Bootstrap collapse transition to settle, then collapse and re-expand
    await newSearchPage.contactSectionButton.page().waitForTimeout(450);
    await newSearchPage.contactSectionButton.click();
    await expect(newSearchPage.contactSectionButton).toHaveAttribute('aria-expanded', 'false');
    await newSearchPage.contactSectionButton.page().waitForTimeout(450);
    await newSearchPage.contactSectionButton.click();
    await expect(newSearchPage.contactSectionButton).toHaveAttribute('aria-expanded', 'true');

    // Verify Show Inactive checkbox has accessible label & checked state
    await newSearchPage.toggleShowInactiveAddresses(true);
    const checkboxId = await newSearchPage.showInactiveAddressesCheckbox.getAttribute('id');
    expect(checkboxId).toBeTruthy();

    const associatedLabel = newSearchPage.frameLocator.locator(`label[for="${checkboxId ?? ''}"]`);
    await expect(associatedLabel).toContainText(/Show Inactive/i);
  });
});
