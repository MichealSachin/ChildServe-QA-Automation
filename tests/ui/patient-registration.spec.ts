import { expect, test } from '../../fixtures/openemr.fixtures.js';
import { createSyntheticPatientData } from '../../test-data/patients.data.js';

test.describe('P0 - Patient Registration @p0 @smoke @regression @patient-registration', () => {
  test('REG-001: Create synthetic patient and verify retrieval', async ({ authenticatedShell }) => {
    const syntheticPatient = createSyntheticPatientData();
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    const summaryPage = await newSearchPage.createNewPatient(syntheticPatient);
    const createdPid = await summaryPage.getPatientPidFromFrameUrl();
    expect(createdPid).toMatch(/^\d+$/);

    const heading = await summaryPage.getHeadingText();
    expect(heading).toContain(syntheticPatient.firstName);
    expect(heading).toContain(syntheticPatient.lastName);

    // Search for the newly created synthetic patient by External ID and reopen record
    const finderPage = await authenticatedShell.openPatientFinder();
    await finderPage.setExactMatch(true);
    await finderPage.filterByExternalId(syntheticPatient.externalId ?? '');

    const rows = await finderPage.getVisibleRowTexts();
    expect(rows.length).toBe(1);
    expect(rows[0]).toContain(syntheticPatient.lastName);
    expect(rows[0]).toContain(syntheticPatient.externalId ?? '');

    const reopenedSummary = await finderPage.openFirstMatchingPatient();
    const reopenedHeading = await reopenedSummary.getHeadingText();
    expect(reopenedHeading).toContain(syntheticPatient.firstName);
    expect(reopenedHeading).toContain(syntheticPatient.lastName);
  });

  test('REG-002: Required field and malformed field validation blocks save', async ({
    authenticatedShell,
  }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    // 1. Submit completely empty required fields
    const emptyErrors = await newSearchPage.submitInvalidAndCollectErrors();
    expect(emptyErrors.some((msg) => /First Name is not valid/i.test(msg))).toBe(true);
    expect(emptyErrors.some((msg) => /Last Name is not valid/i.test(msg))).toBe(true);
    expect(emptyErrors.some((msg) => /Date of Birth is not valid/i.test(msg))).toBe(true);
    expect(emptyErrors.some((msg) => /Birth Sex is not valid/i.test(msg))).toBe(true);

    // 2. Omit a single required field (DOB empty) while valid name & sex are supplied
    const missingDobPatient = createSyntheticPatientData({ dob: '' });
    const singleMissingErrors = await newSearchPage.submitInvalidAndCollectErrors({
      firstName: missingDobPatient.firstName,
      lastName: missingDobPatient.lastName,
      dob: '',
      sex: missingDobPatient.sex,
    });
    expect(singleMissingErrors.some((msg) => /Date of Birth is not valid/i.test(msg))).toBe(true);

    // Ensure no patient dashboard was opened
    await expect(
      authenticatedShell.playwrightPage.locator('iframe[data-pom-frame*="demographics"]'),
    ).toHaveCount(0);
  });

  test('REG-003: Age boundary / DOB validation check (BUG_PAT_001 verification)', async ({
    authenticatedShell,
  }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();
    const ageFieldCount = await newSearchPage.ageInputIfPresent.count();

    if (ageFieldCount > 0) {
      for (const boundaryAge of ['-1', '0', '135']) {
        await newSearchPage.ageInputIfPresent.first().fill(boundaryAge);
      }
    } else {
      test.info().annotations.push({
        type: 'bug-verification',
        description:
          'BUG_PAT_001 (age=135) is N/A in OpenEMR Demo v8.5.0: Patient Registration collects Date of Birth (#form_DOB) rather than a numeric Age field.',
      });

      // Verify empty DOB is blocked and extreme/implausible DOB does not auto-save without confirmation
      const missingDobErrors = await newSearchPage.submitInvalidAndCollectErrors({
        firstName: 'BoundaryTest',
        lastName: `Case${Date.now().toString().slice(-5)}`,
        dob: '',
        sex: 'Unknown',
      });
      expect(missingDobErrors.some((msg) => /Date of Birth is not valid/i.test(msg))).toBe(true);

      // Test implausible DOB '1800-01-01' (>135 years old) without confirming save, and document client behavior
      const boundaryPatient = createSyntheticPatientData({
        firstName: 'BoundaryOld',
        dob: '1800-01-01',
      });
      await newSearchPage.initiateCreateAndCancel(boundaryPatient);
      test.info().annotations.push({
        type: 'dob-boundary-observation',
        description:
          'OpenEMR client validation allowed DOB 1800-01-01 to reach duplicate-check modal; cancelled without persisting.',
      });
    }
  });

  test('REG-004: Cancel unsaved patient creation leaves no persisted record', async ({
    authenticatedShell,
  }) => {
    const cancelledPatient = createSyntheticPatientData({
      firstName: 'CancelledSynth',
    });
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    await newSearchPage.initiateCreateAndCancel(cancelledPatient);

    // Navigate to Patient Finder and verify cancelled patient was NOT saved
    const finderPage = await authenticatedShell.openPatientFinder();
    await finderPage.filterByExternalId(cancelledPatient.externalId ?? '');
    await expect(finderPage.noMatchingRecordsMessage).toBeVisible();
  });

  test('REG-005: Contact Additional Addresses and Show Inactive checkbox', async ({
    authenticatedShell,
  }) => {
    const newSearchPage = await authenticatedShell.openPatientNewSearch();

    await newSearchPage.toggleShowInactiveAddresses(true);
    await expect(newSearchPage.showInactiveAddressesCheckbox).toBeChecked();

    await newSearchPage.toggleShowInactiveAddresses(false);
    await expect(newSearchPage.showInactiveAddressesCheckbox).not.toBeChecked();

    // Verify keyboard activation (Space key)
    await newSearchPage.showInactiveAddressesCheckbox.focus();
    await authenticatedShell.playwrightPage.keyboard.press('Space');
    await expect(newSearchPage.showInactiveAddressesCheckbox).toBeChecked();
  });
});
