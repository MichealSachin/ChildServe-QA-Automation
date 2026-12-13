import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { INVALID_SEARCH_INPUTS, KNOWN_DEMO_PATIENT } from '../../test-data/patients.data.js';

test.describe('P0 - Patient Search @p0 @smoke @regression @patient-search', () => {
  test('PAT-001: Patient menu and New/Search navigation', async ({ authenticatedShell }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    await expect(newSearchPage.heading).toBeVisible();
    await expect(newSearchPage.firstNameInput).toBeVisible();
    await expect(newSearchPage.externalIdInput).toBeVisible();
    await expect(newSearchPage.searchButton).toBeVisible();
  });

  test('PAT-002 (TC_PAT_001): Search with valid synthetic Patient ID', async ({
    authenticatedShell,
  }) => {
    const finderPage = await authenticatedShell.openPatientFinder();

    await finderPage.setExactMatch(true);
    await finderPage.filterByExternalId(KNOWN_DEMO_PATIENT.externalId);

    const rows = await finderPage.getVisibleRowTexts();
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(rows.some((row) => row.includes(KNOWN_DEMO_PATIENT.lastName))).toBe(true);
    expect(rows.some((row) => row.includes(KNOWN_DEMO_PATIENT.externalId))).toBe(true);

    // Ensure no unrelated patient record is returned when exact External ID filter is applied
    for (const row of rows) {
      expect(row).toContain(KNOWN_DEMO_PATIENT.externalId);
    }

    const summaryPage = await finderPage.openFirstMatchingPatient();
    const headingText = await summaryPage.getHeadingText();
    expect(headingText).toContain(KNOWN_DEMO_PATIENT.firstName);
    expect(headingText).toContain(KNOWN_DEMO_PATIENT.lastName);
  });

  test('PAT-003 (TC_PAT_002): Search with invalid or nonnumeric Patient IDs', async ({
    authenticatedShell,
  }) => {
    const finderPage = await authenticatedShell.openPatientFinder();

    const invalidInputs = [
      INVALID_SEARCH_INPUTS.nonexistentAlphanumeric,
      INVALID_SEARCH_INPUTS.outOfRangeNumeric,
      INVALID_SEARCH_INPUTS.specialCharactersOnly,
    ];

    for (const input of invalidInputs) {
      await finderPage.filterByExternalId(input);
      await expect(finderPage.noMatchingRecordsMessage).toBeVisible();

      const bodyText = await finderPage.frameLocator.locator('body').innerText();
      expect(bodyText).not.toMatch(/SQL syntax|Fatal error|Warning:|Uncaught|Exception/i);
    }
  });

  test('PAT-004: Empty patient search validation and bounded behavior', async ({
    authenticatedShell,
  }) => {
    // 1. Top-bar global search with empty input opens paginated Finder (bounded page size, never unbounded dump)
    const finderPage = await authenticatedShell.searchTopBar('');
    const finderRows = await finderPage.getVisibleRowTexts();
    expect(finderRows.length).toBeGreaterThan(0);
    expect(finderRows.length).toBeLessThanOrEqual(25);
    await expect(finderPage.infoSummary).toContainText(/Showing 1 to \d+ of \d+ entries/i);

    // 2. Patient New/Search Search button opens bounded paginated selector (100 per page max)
    const newSearchPage = await authenticatedShell.openPatientNewSearch();
    const popupFrame = await newSearchPage.openSearchPopup();
    const popupText = await popupFrame.locator('body').innerText();
    expect(popupText).toMatch(/1\s*-\s*\d+\s+of\s+\d+/i);
    await newSearchPage.closeSearchPopup();
  });

  test('PAT-005: Demographics search with partial, trimmed, and mixed-case input', async ({
    authenticatedShell,
  }) => {
    const finderPage = await authenticatedShell.openPatientFinder();

    const queries = [
      KNOWN_DEMO_PATIENT.lastName,
      KNOWN_DEMO_PATIENT.lastName.slice(0, 6),
      `  ${KNOWN_DEMO_PATIENT.lastName}  `,
      KNOWN_DEMO_PATIENT.lastName.toLowerCase(),
    ];

    for (const query of queries) {
      await finderPage.filterByName(query.trim());
      await expect
        .poll(
          async () => {
            const rows = await finderPage.getVisibleRowTexts();
            return rows.some((row) =>
              row.toLowerCase().includes(KNOWN_DEMO_PATIENT.lastName.toLowerCase()),
            );
          },
          { message: `Expected matching row for query "${query}"` },
        )
        .toBe(true);
    }

    // Verify leading/trailing whitespace passed directly to global search returns same safe match or clean empty state
    await finderPage.filterByName(`  ${KNOWN_DEMO_PATIENT.lastName}  `);
    const bodyText = await finderPage.frameLocator.locator('body').innerText();
    expect(bodyText).not.toMatch(/SQL syntax|Fatal error|Warning:/i);
  });
});
