import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { VIEWPORT_PRESETS } from '../../test-data/patients.data.js';

test.describe('P1 - Responsiveness @p1 @regression @responsive', () => {
  test('RESP-001: Login layout and controls across desktop, tablet, and mobile viewports', async ({
    loginPage,
  }) => {
    for (const preset of VIEWPORT_PRESETS) {
      await loginPage.setViewport(preset.width, preset.height);
      await loginPage.open();

      await loginPage.assertNoHorizontalOverflow(4);
      await expect(loginPage.usernameInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.languageSelect).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.loginButton).toBeEnabled();

      await loginPage.acknowledgmentLink.scrollIntoViewIfNeeded();
      await expect(loginPage.acknowledgmentLink).toBeVisible();
    }
  });

  test('RESP-002: Authenticated shell and patient frame at desktop and mobile widths', async ({
    authenticatedShell,
  }) => {
    // Desktop check
    await authenticatedShell.setViewport(1440, 900);
    const desktopNewSearch = await authenticatedShell.openPatientNewSearch();
    await expect(desktopNewSearch.heading).toBeVisible();
    await expect(desktopNewSearch.searchButton).toBeVisible();
    await expect(desktopNewSearch.createPatientButton).toBeVisible();

    // Mobile check
    await authenticatedShell.setViewport(390, 844);
    await expect(authenticatedShell.topNav.navbarToggler).toBeVisible();
    await authenticatedShell.topNav.ensureNavExpandedIfCollapsed();
    await expect(authenticatedShell.topNav.patientMenuButton).toBeVisible();

    await expect(desktopNewSearch.heading).toBeVisible();
    await desktopNewSearch.contactSectionButton.scrollIntoViewIfNeeded();
    await expect(desktopNewSearch.contactSectionButton).toBeVisible();
    await desktopNewSearch.searchButton.scrollIntoViewIfNeeded();
    await expect(desktopNewSearch.searchButton).toBeVisible();
    await desktopNewSearch.createPatientButton.scrollIntoViewIfNeeded();
    await expect(desktopNewSearch.createPatientButton).toBeVisible();
  });
});
