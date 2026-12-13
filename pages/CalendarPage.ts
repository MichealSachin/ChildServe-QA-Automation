import { expect, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../config/env.config.js';
import { BaseFrameComponent } from './base/BaseFrameComponent.js';

/**
 * Page Object for OpenEMR's Calendar & Appointments iframe (`interface/main/calendar/index.php`).
 */
export class CalendarPage extends BaseFrameComponent {
  constructor(page: Page) {
    super(page, 'iframe[src*="calendar/index.php"]:visible', 'calendar/index.php');
  }

  public get dayViewLink(): Locator {
    return this.frameLocator.getByRole('link', { name: 'Day', exact: true });
  }

  public get weekViewLink(): Locator {
    return this.frameLocator.getByRole('link', { name: 'Week', exact: true });
  }

  public get monthViewLink(): Locator {
    return this.frameLocator.getByRole('link', { name: 'Month', exact: true });
  }

  public get facilitySelect(): Locator {
    return this.frameLocator.locator('select').first();
  }

  public get providerListbox(): Locator {
    return this.frameLocator.getByRole('listbox').first();
  }

  public async waitUntilReady(): Promise<void> {
    await this.waitForFrameReady(envConfig.timeouts.frameLoad);
    await expect(this.dayViewLink).toBeVisible({ timeout: envConfig.timeouts.frameLoad });
  }

  public async switchToView(view: 'Day' | 'Week' | 'Month'): Promise<void> {
    const target =
      view === 'Day' ? this.dayViewLink : view === 'Week' ? this.weekViewLink : this.monthViewLink;
    await expect(target).toBeVisible();
    await target.click();
  }
}
