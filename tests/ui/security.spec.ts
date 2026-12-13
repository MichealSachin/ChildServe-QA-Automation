import { envConfig } from '../../config/env.config.js';
import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { LoginPage } from '../../pages/index.js';
import { INJECTION_SEARCH_PAYLOADS } from '../../test-data/patients.data.js';

test.describe('P1 - Session, Security, and Regression Integrity @p1 @regression @security', () => {
  test('SEC-001: Password field masking and absence from URL/DOM snapshots', async ({
    loginPage,
    page,
  }) => {
    await loginPage.open();
    const secretProbe = 'SynthSecret#2026!';
    await loginPage.passwordInput.fill(secretProbe);

    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    expect(page.url()).not.toContain(secretProbe);

    // Ensure secret is never exposed in visible page text or static HTML value attribute
    const visibleBodyText = await page.locator('body').innerText();
    expect(visibleBodyText).not.toContain(secretProbe);

    const staticValueAttr = await loginPage.passwordInput.getAttribute('value');
    expect(staticValueAttr ?? '').not.toContain(secretProbe);

    // Verify the password input has accessible role/name without leaking plaintext into visible text
    const htmlContent = await page.content();
    expect(htmlContent).not.toContain(secretProbe);
  });

  test('SEC-002: Injection-style search payloads do not execute scripts or expose SQL errors', async ({
    authenticatedShell,
    page,
  }) => {
    let unexpectedAlertTriggered = false;
    page.on('dialog', async (dialog) => {
      unexpectedAlertTriggered = true;
      await dialog.dismiss();
    });

    const finderPage = await authenticatedShell.openPatientFinder();

    for (const payload of INJECTION_SEARCH_PAYLOADS) {
      await finderPage.filterByExternalId(payload);
      await expect(finderPage.noMatchingRecordsMessage).toBeVisible();

      const bodyText = await finderPage.frameLocator.locator('body').innerText();
      expect(bodyText).not.toMatch(/SQL syntax|mysqli|PDOException|Fatal error|Warning:/i);

      // Verify script tags were not injected as executable DOM elements inside the frame
      const injectedElements = await finderPage.frameLocator
        .locator('script:has-text("CHILDServe_TEST")')
        .count();
      expect(injectedElements).toBe(0);
    }

    expect(unexpectedAlertTriggered).toBe(false);
  });

  test('SEC-003: Browser context session isolation across parallel contexts', async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    try {
      const pageA = await contextA.newPage();
      const pageB = await contextB.newPage();

      const loginA = new LoginPage(pageA);
      const loginB = new LoginPage(pageB);

      // Context A authenticates while Context B remains unauthenticated
      await loginA.open();
      const shellA = await loginA.loginAs();
      await shellA.expectAuthenticated();

      await pageB.goto(envConfig.routes.patientNewSearch, { waitUntil: 'domcontentloaded' });
      await expect(pageB.locator('#form_fname')).toHaveCount(0);

      // Now Context B logs in independently
      await loginB.open();
      const shellB = await loginB.loginAs();
      await shellB.expectAuthenticated();

      // Logging out of Context A must NOT invalidate Context B's isolated session
      await shellA.logout();
      await expect(loginA.usernameInput).toBeVisible();

      await shellB.expectAuthenticated();
      const finderB = await shellB.openPatientFinder();
      await expect(finderB.heading).toBeVisible();
    } finally {
      await contextA.close();
      await contextB.close();
    }
  });
});
