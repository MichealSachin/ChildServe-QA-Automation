import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { KNOWN_DEMO_PATIENT } from '../../test-data/patients.data.js';

test.describe('P1 - Cross-Browser Compatibility @p1 @regression @cross-browser', () => {
  test('BROWSER-001: Login, patient navigation, and read-only valid-ID search', async ({
    authenticatedShell,
  }, testInfo) => {
    testInfo.annotations.push({
      type: 'browser-project',
      description: `Executed on browser project: ${testInfo.project.name}`,
    });

    const newSearchPage = await authenticatedShell.openPatientNewSearch();
    await expect(newSearchPage.heading).toBeVisible();

    const finderPage = await authenticatedShell.openPatientFinder();
    await finderPage.setExactMatch(true);
    await finderPage.filterByExternalId(KNOWN_DEMO_PATIENT.externalId);

    const rows = await finderPage.getVisibleRowTexts();
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(rows.some((row) => row.includes(KNOWN_DEMO_PATIENT.lastName))).toBe(true);
  });
});
