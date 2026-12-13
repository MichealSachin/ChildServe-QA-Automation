import { envConfig } from '../../config/env.config.js';
import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { LoginPage, MainShellPage } from '../../pages/index.js';
import { getActiveElementSnapshot } from '../../utils/testHelpers.js';

test.describe('P0 - Release Smoke and Authentication @p0 @smoke @regression @auth', () => {
  test('AUT-001: Login page baseline and keyboard tab order', async ({
    loginPage,
    page,
    diagnostics,
  }) => {
    await loginPage.open();

    await expect(page).toHaveTitle(/OpenEMR Login/i);
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    await expect(loginPage.languageSelect).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.loginButton).toBeEnabled();
    await expect(loginPage.acknowledgmentLink).toBeVisible();

    const facilityPresent = await loginPage.hasFacilitySelector();
    test.info().annotations.push({
      type: 'environment-observation',
      description: `Facility selector rendered on demo login page: ${facilityPresent}`,
    });

    // Verify logical keyboard focus progression without traps
    await loginPage.usernameInput.focus();
    const visitedIdsOrTags: string[] = [];
    for (let step = 0; step < 5; step++) {
      const snap = await getActiveElementSnapshot(page);
      const token = snap.id || snap.name || snap.text || snap.tagName;
      visitedIdsOrTags.push(token);
      expect(snap.hasVisibleFocusStyle).toBe(true);
      if (token.includes('Acknowledgments')) {
        break;
      }
      await page.keyboard.press('Tab');
    }

    expect(visitedIdsOrTags).toContain('authUser');
    expect(visitedIdsOrTags).toContain('clearPass');
    expect(visitedIdsOrTags).toContain('login-button');
    expect(diagnostics.pageErrors).toEqual([]);
  });

  test('AUT-002: Valid login, landing state, and reload stability', async ({ loginPage }) => {
    await loginPage.open();
    await loginPage.fillCredentials(envConfig.credentials.validAdmin);
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

    await loginPage.submitLoginForm();
    const shell = new MainShellPage(loginPage.playwrightPage);
    await shell.expectAuthenticated();
    await shell.modals.dismissRegistrationPromptIfPresent();

    await expect(loginPage.errorBanner).toHaveCount(0);

    // Reload once and document/verify OpenEMR session behavior (token_main may re-prompt login on hard reload)
    await shell.reload();
    const postReloadUrl = loginPage.currentUrl();
    if (postReloadUrl.includes('main/tabs/main.php')) {
      await shell.expectAuthenticated();
      test.info().annotations.push({
        type: 'session-reload',
        description: 'Authenticated session persisted across page reload.',
      });
    } else {
      await expect(loginPage.usernameInput).toBeVisible();
      test.info().annotations.push({
        type: 'session-reload-observation',
        description: `Hard reload of main.php?token_main=... redirected to login (${postReloadUrl}); recorded per AUT-002.`,
      });
    }
  });

  test('AUT-003: Reject invalid credentials consistently', async ({ loginPage, page }) => {
    const invalidCombinations = [
      envConfig.credentials.invalid,
      {
        username: envConfig.credentials.invalid.username,
        password: envConfig.credentials.validAdmin.password,
      },
      {
        username: envConfig.credentials.validAdmin.username,
        password: envConfig.credentials.invalid.password,
      },
    ];

    for (const creds of invalidCombinations) {
      await loginPage.open();
      const message = await loginPage.loginExpectingFailure(creds);
      expect(message).toMatch(/invalid|incorrect|failed/i);
      expect(page.url()).toContain('interface/login/login.php');
      expect(page.url()).not.toContain(creds.password);
      await expect(page.getByRole('button', { name: 'Patient', exact: true })).toHaveCount(0);
    }
  });

  test('AUT-004: Required-field and whitespace validation', async ({
    loginPage,
    page,
    diagnostics,
  }) => {
    await loginPage.open();
    const emptyError = await loginPage.submitEmpty();
    expect(emptyError).toMatch(/invalid|required|empty/i);
    expect(page.url()).toContain('interface/login/login.php');
    expect(diagnostics.pageErrors).toEqual([]);

    // Whitespace-only values must not authenticate
    const whitespaceMsg = await loginPage.loginExpectingFailure({
      username: '   ',
      password: '   ',
    });
    expect(whitespaceMsg).toMatch(/invalid|incorrect|failed/i);
    expect(page.url()).toContain('interface/login/login.php');
  });

  test('AUT-005: Language and facility controls behave safely', async ({ loginPage, page }) => {
    await loginPage.open();

    const errorAfterLang = await loginPage.loginExpectingFailure(envConfig.credentials.invalid, {
      languageLabel: 'Spanish (Spain)',
    });
    expect(errorAfterLang.length).toBeGreaterThan(0);
    await expect(loginPage.languageSelect).toBeVisible();

    const facilityApplied = await loginPage.selectFacilityIfAvailable('My default facility');
    test.info().annotations.push({
      type: 'environment-observation',
      description: `Facility selector interactive during login: ${facilityApplied}`,
    });

    const shell = await loginPage.loginAs(envConfig.credentials.validAdmin, {
      languageLabel: 'Default - English (Standard)',
    });
    await shell.expectAuthenticated();
    expect(page.url()).toContain('main/tabs/main.php');
  });

  test('AUT-006: Logout ends session and blocks back/protected access', async ({
    authenticatedShell,
    page,
  }) => {
    await authenticatedShell.logout();

    const loginPage = new LoginPage(page);
    await expect(loginPage.usernameInput).toBeVisible();

    // Navigating back must not restore an active clinical menu
    await authenticatedShell.goBack();
    const isStillLogin = page.url().includes('login.php');
    if (!isStillLogin) {
      await authenticatedShell.navigateTo(envConfig.routes.patientNewSearch);
      await expect(page.getByRole('heading', { name: 'Search or Add Patient' })).toHaveCount(0);
    }

    // Direct protected route access after logout must not expose patient data
    await authenticatedShell.navigateTo(envConfig.routes.patientNewSearch);
    await expect(page.getByRole('heading', { name: 'Search or Add Patient' })).toHaveCount(0);
    await expect(page.locator('#form_fname')).toHaveCount(0);
  });

  test('AUT-007: Unauthorized direct URL protection on fresh context', async ({ browser }) => {
    const isolatedContext = await browser.newContext();
    try {
      const freshPage = await isolatedContext.newPage();
      await freshPage.goto(envConfig.routes.patientNewSearch, { waitUntil: 'domcontentloaded' });
      await expect(freshPage.locator('#form_fname')).toHaveCount(0);
      await expect(freshPage.getByRole('heading', { name: 'Search or Add Patient' })).toHaveCount(0);

      await freshPage.goto(envConfig.routes.mainTabs, { waitUntil: 'domcontentloaded' });
      await expect(freshPage.getByRole('button', { name: 'Patient', exact: true })).toHaveCount(0);
    } finally {
      await isolatedContext.close();
    }
  });
});
