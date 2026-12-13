import { expect, test } from '../../fixtures/openemr.fixtures.js';

test.describe('P1 - Network and Application Error Handling @p1 @regression @error-handling', () => {
  test('ERR-001a: Isolated aborted patient-frame request fails predictably and recovers on retry', async ({
    authenticatedShell,
    page,
  }) => {
    const newPhpPattern = '**/interface/new/new.php*';
    let abortedCount = 0;

    await page.route(newPhpPattern, async (route) => {
      abortedCount += 1;
      await route.abort('failed');
    });

    await authenticatedShell.topNav.clickPatientNewSearch();
    await page.waitForTimeout(1500);
    expect(abortedCount).toBeGreaterThanOrEqual(1);

    // Must not falsely show "Search or Add Patient" heading when route failed
    await expect(page.frameLocator('iframe[src*="new/new.php"]:visible').getByRole('heading', {
      name: 'Search or Add Patient',
    })).toHaveCount(0);

    // Restore route and retry opening Patient -> New/Search
    await page.unroute(newPhpPattern);
    const recoveredPage = await authenticatedShell.openPatientNewSearch();
    await expect(recoveredPage.heading).toBeVisible();
  });

  test('ERR-001b: Normal login and patient navigation emit no application errors or unexpected 4xx/5xx', async ({
    loginPage,
    diagnostics,
  }) => {
    await loginPage.open();
    const shell = await loginPage.loginAs();
    await shell.openPatientNewSearch();
    await shell.openPatientFinder();

    expect(diagnostics.pageErrors).toEqual([]);

    const appHttpFailures = diagnostics.httpFailures.filter(
      (failure) => failure.classification === 'application',
    );
    const noiseHttpFailures = diagnostics.httpFailures.filter(
      (failure) => failure.classification === 'known-demo-noise',
    );

    if (noiseHttpFailures.length > 0) {
      test.info().annotations.push({
        type: 'classified-demo-noise',
        description: JSON.stringify(noiseHttpFailures),
      });
    }
    if (diagnostics.consoleErrors.length > 0) {
      test.info().annotations.push({
        type: 'console-errors',
        description: JSON.stringify(diagnostics.consoleErrors),
      });
    }

    expect(appHttpFailures).toEqual([]);
  });
});
