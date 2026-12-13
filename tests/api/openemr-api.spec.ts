import { OpenEmrApiClient } from '../../API-Testing/clients/OpenEmrApiClient.js';
import { API_ENDPOINTS, API_SEARCH_CASES } from '../../API-Testing/data/api-test-data.js';
import {
  validateFinderAjaxSchema,
  type FinderAjaxResponse,
} from '../../API-Testing/schemas/patient.schema.js';
import { expect, test } from '../../fixtures/openemr.fixtures.js';

test.describe('API - OpenEMR HTTP & Endpoint Validation @api @regression', () => {
  test('API-001: Login endpoint returns 200 HTML without server errors', async ({ request }) => {
    const client = new OpenEmrApiClient(request);
    const res = await client.get(API_ENDPOINTS.LOGIN_PAGE);

    expect(res.status).toBe(200);
    expect(res.headers['content-type'] ?? '').toMatch(/text\/html/i);
    expect(res.bodyText).toContain('authUser');
    expect(res.bodyText).not.toMatch(/Fatal error|Uncaught/i);
  });

  test('API-002: Authenticated patient finder AJAX endpoint returns valid schema for known ID', async ({
    request,
  }) => {
    const client = new OpenEmrApiClient(request);
    const authRes = await client.authenticateWebSession();
    expect(authRes.status()).toBeLessThan(500);

    const res = await client.searchPatientsFinderAjax<FinderAjaxResponse>(
      API_SEARCH_CASES.validExternalId,
    );

    expect(res.status).toBe(200);
    const schemaCheck = validateFinderAjaxSchema(res.json);
    expect(schemaCheck.valid, `Schema errors: ${schemaCheck.errors.join(', ')}`).toBe(true);
    expect(res.json?.iTotalDisplayRecords ?? 0).toBeGreaterThanOrEqual(1);
  });

  test('API-003: Unauthenticated access to protected endpoints is denied', async ({ playwright }) => {
    const freshRequest = await playwright.request.newContext();
    try {
      const client = new OpenEmrApiClient(freshRequest);

      const finderRes = await client.get(API_ENDPOINTS.FINDER_AJAX);
      // OpenEMR denies unauthenticated AJAX either with 401/403/redirect or empty/login body
      expect(finderRes.status).toBeLessThan(500);
      expect(finderRes.json).toBeUndefined();

      const restRes = await client.get(API_ENDPOINTS.REST_PATIENT);
      expect([401, 403, 404]).toContain(restRes.status);
    } finally {
      await freshRequest.dispose();
    }
  });

  test('API-004: Negative and boundary search queries return zero records cleanly', async ({
    request,
  }) => {
    const client = new OpenEmrApiClient(request);
    await client.authenticateWebSession();

    const negativeInputs = [
      API_SEARCH_CASES.nonexistentId,
      API_SEARCH_CASES.negativeBoundary,
      API_SEARCH_CASES.specialChars,
    ];

    for (const query of negativeInputs) {
      const res = await client.searchPatientsFinderAjax<FinderAjaxResponse>(query);

      expect(res.status).toBe(200);
      const schemaCheck = validateFinderAjaxSchema(res.json);
      expect(schemaCheck.valid).toBe(true);
      expect(res.json?.iTotalDisplayRecords).toBe(0);
      expect(res.bodyText).not.toMatch(/SQL syntax|Fatal error|Warning:/i);
    }
  });

  test('API-005: Probe REST/OAuth2 availability and document demo configuration', async ({
    request,
  }) => {
    const client = new OpenEmrApiClient(request);
    const tokenRes = await client.post(API_ENDPOINTS.OAUTH_TOKEN, {
      grant_type: 'client_credentials',
    });

    expect(tokenRes.status).toBeLessThan(500);
    test.info().annotations.push({
      type: 'api-capability',
      description: `OAuth2 token endpoint responded with HTTP ${tokenRes.status}; requires registered client_id/secret if enabled.`,
    });
  });
});
