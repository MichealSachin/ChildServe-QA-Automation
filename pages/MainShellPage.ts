import { expect, type Page } from '@playwright/test';
import { envConfig } from '../config/env.config.js';
import { BasePage } from './base/BasePage.js';
import { ModalDialogComponent } from './components/ModalDialogComponent.js';
import { TopNavComponent } from './components/TopNavComponent.js';
import { CalendarPage } from './CalendarPage.js';
import { PatientFinderPage } from './PatientFinderPage.js';
import { PatientNewSearchPage } from './PatientNewSearchPage.js';

/**
 * Page Object for the authenticated OpenEMR main tabbed workspace (`interface/main/tabs/main.php`).
 * Composes `TopNavComponent` and `ModalDialogComponent` and returns downstream frame page objects.
 */
export class MainShellPage extends BasePage {
  public readonly topNav: TopNavComponent;
  public readonly modals: ModalDialogComponent;

  constructor(page: Page) {
    super(page);
    this.topNav = new TopNavComponent(page);
    this.modals = new ModalDialogComponent(page);
  }

  public async expectAuthenticated(): Promise<void> {
    await this.waitForUrlMatch(/main\/tabs\/main\.php/);
    await expect
      .poll(
        async () => {
          const patientVisible = await this.topNav.patientMenuButton.isVisible().catch(() => false);
          const togglerVisible = await this.topNav.navbarToggler.isVisible().catch(() => false);
          return patientVisible || togglerVisible;
        },
        {
          timeout: envConfig.timeouts.navigation,
          message: 'Expected main navigation menu or responsive navbar toggler to be visible',
        },
      )
      .toBe(true);
    await expect(this.page.locator('#authUser')).toHaveCount(0);
  }

  public async openPatientNewSearch(): Promise<PatientNewSearchPage> {
    await this.topNav.clickPatientNewSearch();
    const newSearchPage = new PatientNewSearchPage(this.page);
    await newSearchPage.waitUntilReady();
    return newSearchPage;
  }

  public async openPatientFinder(): Promise<PatientFinderPage> {
    await this.topNav.clickPatientFinder();
    const finderPage = new PatientFinderPage(this.page);
    await finderPage.waitUntilReady();
    return finderPage;
  }

  public async openCalendar(): Promise<CalendarPage> {
    await this.topNav.ensureNavExpandedIfCollapsed();
    await expect(this.topNav.calendarMenuItem).toBeVisible();
    await this.topNav.calendarMenuItem.click();
    const calendarPage = new CalendarPage(this.page);
    await calendarPage.waitUntilReady();
    return calendarPage;
  }

  public async searchTopBar(term: string): Promise<PatientFinderPage> {
    await this.topNav.searchGlobalDemographics(term);
    const finderPage = new PatientFinderPage(this.page);
    await finderPage.waitUntilReady();
    return finderPage;
  }

  public async logout(): Promise<void> {
    await this.topNav.clickLogout();
    await this.waitForUrlMatch(/interface\/login\/login\.php/);
  }
}
