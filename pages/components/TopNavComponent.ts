import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Component encapsulating OpenEMR's persistent top navigation shell,
 * global demographics search bar, responsive navbar toggler, and user profile menu.
 */
export class TopNavComponent {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public get navbarToggler(): Locator {
    return this.page.locator('button.navbar-toggler');
  }

  public get patientMenuButton(): Locator {
    return this.page.getByRole('button', { name: 'Patient', exact: true });
  }

  public get calendarMenuItem(): Locator {
    return this.page.getByText('Calendar', { exact: true }).first();
  }

  public get newSearchMenuItem(): Locator {
    return this.page.getByText('New/Search', { exact: true });
  }

  public get finderMenuItem(): Locator {
    return this.page.getByText('Finder', { exact: true }).first();
  }

  public get dashboardMenuItem(): Locator {
    return this.page.getByText('Dashboard', { exact: true }).first();
  }

  public get globalSearchInput(): Locator {
    return this.page.getByRole('textbox', { name: 'Search by any demographics' });
  }

  public get globalSearchButton(): Locator {
    return this.page.locator('#search_globals');
  }

  public get userIconButton(): Locator {
    return this.page.locator('#user_icon');
  }

  public get logoutMenuItem(): Locator {
    return this.page.getByText('Logout', { exact: true });
  }

  public get activeTabs(): Locator {
    return this.page.locator('.tabControls .tabSpan, [data-bind*="tabData"]');
  }

  /**
   * Ensures the collapsed mobile navigation drawer is expanded when testing narrow viewports.
   */
  public async ensureNavExpandedIfCollapsed(): Promise<void> {
    if (await this.navbarToggler.isVisible().catch(() => false)) {
      const expanded = await this.navbarToggler.getAttribute('aria-expanded');
      if (expanded !== 'true') {
        await this.navbarToggler.click();
      }
    }
  }

  public async openPatientMenu(): Promise<void> {
    await this.ensureNavExpandedIfCollapsed();
    await expect(this.patientMenuButton).toBeVisible();
    await this.patientMenuButton.click();
  }

  public async clickPatientNewSearch(): Promise<void> {
    await this.openPatientMenu();
    await expect(this.newSearchMenuItem).toBeVisible();
    await this.newSearchMenuItem.click();
  }

  public async clickPatientFinder(): Promise<void> {
    await this.openPatientMenu();
    await expect(this.finderMenuItem).toBeVisible();
    await this.finderMenuItem.click();
  }

  public async searchGlobalDemographics(term: string): Promise<void> {
    await this.ensureNavExpandedIfCollapsed();
    await expect(this.globalSearchInput).toBeVisible();
    await this.globalSearchInput.fill(term);
    await expect(this.globalSearchButton).toBeVisible();
    await this.globalSearchButton.click();
  }

  public async clickLogout(): Promise<void> {
    await this.ensureNavExpandedIfCollapsed();
    await expect(this.userIconButton).toBeVisible();
    await this.userIconButton.click();
    await expect(this.logoutMenuItem).toBeVisible();
    await this.logoutMenuItem.click();
  }
}
