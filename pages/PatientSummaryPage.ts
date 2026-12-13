import { expect, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../config/env.config.js';
import { BaseFrameComponent } from './base/BaseFrameComponent.js';

/**
 * Page Object for OpenEMR's Patient Medical Record Dashboard (`interface/patient_file/summary/demographics.php`).
 */
export class PatientSummaryPage extends BaseFrameComponent {
  constructor(page: Page) {
    super(page, 'iframe[src*="demographics.php"]:visible', 'demographics.php');
  }

  public get dashboardHeading(): Locator {
    return this.frameLocator.getByText(/Medical Record Dashboard/i).first();
  }

  public get demographicsCard(): Locator {
    return this.frameLocator.locator('#DEM, .card').filter({ hasText: /Who/i }).first();
  }

  public async waitUntilReady(): Promise<void> {
    await this.waitForFrameReady(envConfig.timeouts.frameLoad);
    await expect(this.dashboardHeading).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
  }

  public async getPatientPidFromFrameUrl(): Promise<string> {
    const frame = await this.waitForFrameReady();
    const match = frame.url().match(/set_pid=(\d+)/);
    return match?.[1] ?? '';
  }

  public async getHeadingText(): Promise<string> {
    return (await this.dashboardHeading.innerText()).trim();
  }

  public async getSummaryBodyText(): Promise<string> {
    return (await this.frameLocator.locator('body').innerText()).trim();
  }
}
