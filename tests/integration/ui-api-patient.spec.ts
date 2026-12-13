import { OpenEmrApiClient } from '../../API-Testing/clients/OpenEmrApiClient.js';
import {
  validateFinderAjaxSchema,
  type FinderAjaxResponse,
} from '../../API-Testing/schemas/patient.schema.js';
import { expect, test } from '../../fixtures/openemr.fixtures.js';
import {
  createSyntheticPatientData,
  KNOWN_DEMO_PATIENT,
} from '../../test-data/patients.data.js';

test.describe('UI + API Integration @e2e @integration @regression', () => {
  test('INTG-001: Create synthetic patient in UI and verify via Finder AJAX API', async ({
    authenticatedShell,
    logger,
  }) => {
    const syntheticPatient = createSyntheticPatientData({
      firstName: 'ChildServeIntg',
    });

    logger.step('Create synthetic patient through UI POM workflow');
    const newSearchPage = await authenticatedShell.openPatientNewSearch();
    const summaryPage = await newSearchPage.createNewPatient(syntheticPatient);
    const createdPid = await summaryPage.getPatientPidFromFrameUrl();
    expect(createdPid).toMatch(/^\d+$/);

    logger.step('Verify created patient via authenticated APIRequestContext');
    const apiClient = new OpenEmrApiClient(authenticatedShell.playwrightPage.context().request);

    const apiRes = await apiClient.searchPatientsFinderAjax<FinderAjaxResponse>(
      syntheticPatient.externalId ?? '',
    );

    expect(apiRes.status).toBe(200);
    expect(validateFinderAjaxSchema(apiRes.json).valid).toBe(true);
    expect(apiRes.json?.iTotalDisplayRecords ?? 0).toBeGreaterThanOrEqual(1);
    expect(JSON.stringify(apiRes.json?.aaData ?? [])).toContain(syntheticPatient.lastName);
  });

  test('INTG-002: Cross-check known patient data between API and UI Dashboard', async ({
    authenticatedShell,
    logger,
  }) => {
    logger.step('Fetch known patient record from Finder AJAX API');
    const apiClient = new OpenEmrApiClient(authenticatedShell.playwrightPage.context().request);

    const apiRes = await apiClient.searchPatientsFinderAjax<FinderAjaxResponse>(
      KNOWN_DEMO_PATIENT.externalId,
    );

    expect(apiRes.status).toBe(200);
    expect(JSON.stringify(apiRes.json?.aaData ?? [])).toContain(KNOWN_DEMO_PATIENT.lastName);

    logger.step('Verify matching record in UI Patient Finder and Medical Record Dashboard');
    const finderPage = await authenticatedShell.openPatientFinder();
    await finderPage.setExactMatch(true);
    await finderPage.filterByExternalId(KNOWN_DEMO_PATIENT.externalId);

    const summaryPage = await finderPage.openFirstMatchingPatient();
    const heading = await summaryPage.getHeadingText();
    expect(heading).toContain(KNOWN_DEMO_PATIENT.firstName);
    expect(heading).toContain(KNOWN_DEMO_PATIENT.lastName);
  });
});
