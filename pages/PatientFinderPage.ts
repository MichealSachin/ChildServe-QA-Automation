import { expect, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../config/env.config.js';
import { BaseFrameComponent } from './base/BaseFrameComponent.js';
import { PatientSummaryPage } from './PatientSummaryPage.js';

/**
 * Page Object for OpenEMR's Patient Finder (`interface/main/finder/dynamic_finder.php`).
 * Supports column-level filtering (External ID, Name, DOB), global DataTables filtering,
 * exact-match toggle, and opening patient records.
 */
export class PatientFinderPage extends BaseFrameComponent {
  constructor(page: Page) {
    super(page, 'iframe[src*="dynamic_finder.php"]:visible', 'dynamic_finder.php');
  }

  public get heading(): Locator {
    return this.frameLocator.getByText('Patient Finder', { exact: true });
  }

  public get patientListPanel(): Locator {
    return this.frameLocator.getByRole('tabpanel', { name: 'Patient List' });
  }

  public get globalSearchInput(): Locator {
    return this.patientListPanel.locator('input[type="search"]').first();
  }

  public get nameFilterInput(): Locator {
    return this.patientListPanel.locator('input[placeholder="Search by Name"]');
  }

  public get externalIdFilterInput(): Locator {
    return this.patientListPanel.locator('input[placeholder="Search by External ID"]');
  }

  public get dobFilterInput(): Locator {
    return this.patientListPanel.locator('input[placeholder="Search by Date of Birth"]');
  }

  public get exactMatchCheckbox(): Locator {
    return this.patientListPanel.locator('#setting_search_type');
  }

  public get tableRows(): Locator {
    return this.patientListPanel.locator('table tbody tr');
  }

  public get noMatchingRecordsMessage(): Locator {
    return this.patientListPanel.getByText('No matching records found');
  }

  public get infoSummary(): Locator {
    return this.patientListPanel.locator('.dataTables_info');
  }

  public async waitUntilReady(): Promise<void> {
    await this.waitForFrameReady(envConfig.timeouts.frameLoad);
    await expect(this.heading).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
    await expect(this.infoSummary).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
  }

  public async filterByExternalId(externalId: string): Promise<void> {
    await this.clearGlobalSearchIfNeeded();
    await expect(this.externalIdFilterInput).toBeVisible();
    await this.triggerFinderSearch(async () => {
      await this.externalIdFilterInput.fill(externalId);
      await this.externalIdFilterInput.press('Enter');
    });
  }

  public async filterByName(name: string): Promise<void> {
    await this.clearGlobalSearchIfNeeded();
    await expect(this.nameFilterInput).toBeVisible();
    await this.triggerFinderSearch(async () => {
      await this.nameFilterInput.fill(name);
      await this.nameFilterInput.press('Enter');
    });
  }

  public async filterGlobally(term: string): Promise<void> {
    await expect(this.globalSearchInput).toBeVisible();
    await this.triggerFinderSearch(async () => {
      await this.globalSearchInput.fill(term);
      await this.globalSearchInput.press('Enter');
    });
  }

  public async setExactMatch(enabled: boolean): Promise<void> {
    const isChecked = await this.exactMatchCheckbox.isChecked();
    if (isChecked === enabled) {
      return;
    }
    await this.triggerFinderSearch(async () => {
      if (enabled) {
        await this.exactMatchCheckbox.check();
      } else {
        await this.exactMatchCheckbox.uncheck();
      }
    });
    if (enabled) {
      await expect(this.exactMatchCheckbox).toBeChecked();
    } else {
      await expect(this.exactMatchCheckbox).not.toBeChecked();
    }
  }

  public async getVisibleRowTexts(): Promise<string[]> {
    const count = await this.tableRows.count();
    const rows: string[] = [];
    for (let i = 0; i < count; i++) {
      rows.push((await this.tableRows.nth(i).innerText()).trim());
    }
    return rows;
  }

  public async openFirstMatchingPatient(): Promise<PatientSummaryPage> {
    await expect(this.tableRows.first()).toBeVisible();
    await expect(this.noMatchingRecordsMessage).toHaveCount(0);
    await this.tableRows.first().click();
    const summaryPage = new PatientSummaryPage(this.page);
    await summaryPage.waitUntilReady();
    return summaryPage;
  }

  private async clearGlobalSearchIfNeeded(): Promise<void> {
    if (await this.globalSearchInput.isVisible().catch(() => false)) {
      const current = await this.globalSearchInput.inputValue().catch(() => '');
      if (current.length > 0) {
        await this.triggerFinderSearch(async () => {
          await this.globalSearchInput.fill('');
          await this.globalSearchInput.press('Enter');
        });
      }
    }
  }

  private async triggerFinderSearch(action: () => Promise<void>): Promise<void> {
    const ajaxPromise = this.page
      .waitForResponse(
        (res) => res.url().includes('dynamic_finder_ajax.php') && res.status() < 500,
        { timeout: envConfig.timeouts.frameLoad },
      )
      .catch(() => null);
    await action();
    await ajaxPromise;
    await this.waitForTableIdle();
  }

  private async waitForTableIdle(): Promise<void> {
    const processing = this.frameLocator.locator('.dataTables_processing');
    await expect(processing).toBeHidden({ timeout: envConfig.timeouts.frameLoad }).catch(() => undefined);
    await expect(this.tableRows.first()).toBeVisible({ timeout: envConfig.timeouts.frameLoad }).catch(() => undefined);
    await this.page.waitForTimeout(400);
  }
}
