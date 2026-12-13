import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '../../fixtures/openemr.fixtures.js';

interface SearchTestCase {
  readonly id: string;
  readonly description: string;
  readonly searchType: 'externalId' | 'name';
  readonly query: string;
  readonly exactMatch: boolean;
  readonly expectMatch: boolean;
  readonly expectedText?: string;
}

const searchCasesPath = path.join(process.cwd(), 'test-data', 'search-cases.json');
const searchCases = JSON.parse(fs.readFileSync(searchCasesPath, 'utf-8')) as SearchTestCase[];

test.describe('Data-Driven Patient Search @p1 @regression @data-driven', () => {
  for (const testCase of searchCases) {
    test(`${testCase.id}: ${testCase.description}`, async ({ authenticatedShell }) => {
      const finderPage = await authenticatedShell.openPatientFinder();
      await finderPage.setExactMatch(testCase.exactMatch);

      if (testCase.searchType === 'externalId') {
        await finderPage.filterByExternalId(testCase.query);
      } else {
        await finderPage.filterByName(testCase.query);
      }

      if (testCase.expectMatch) {
        const rows = await finderPage.getVisibleRowTexts();
        expect(rows.length).toBeGreaterThanOrEqual(1);
        if (testCase.expectedText) {
          expect(rows.some((row) => row.includes(testCase.expectedText!))).toBe(true);
        }
      } else {
        await expect(finderPage.noMatchingRecordsMessage).toBeVisible();
      }
    });
  }
});
