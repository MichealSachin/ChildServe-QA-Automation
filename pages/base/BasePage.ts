import { expect, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../../config/env.config.js';
import { measureHorizontalOverflow } from '../../utils/testHelpers.js';

/**
 * Abstract base class for top-level OpenEMR pages.
 * Centralizes navigation, readiness checks, layout assertions, and viewport utilities.
 */
export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public get playwrightPage(): Page {
    return this.page;
  }

  /**
   * Navigates to a route relative to `baseURL` (or absolute URL) and waits for DOM readiness.
   */
  public async navigateTo(
    routePath: string,
    waitUntil: 'domcontentloaded' | 'load' | 'networkidle' = 'domcontentloaded',
  ): Promise<void> {
    await this.page.goto(routePath, {
      waitUntil,
      timeout: envConfig.timeouts.navigation,
    });
  }

  public async waitForUrlMatch(pattern: RegExp, timeoutMs = envConfig.timeouts.navigation): Promise<void> {
    await expect(this.page).toHaveURL(pattern, { timeout: timeoutMs });
  }

  public async getTitle(): Promise<string> {
    return this.page.title();
  }

  public currentUrl(): string {
    return this.page.url();
  }

  public async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  public async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'domcontentloaded' }).catch(() => undefined);
  }

  public async setViewport(width: number, height: number): Promise<void> {
    await this.page.setViewportSize({ width, height });
  }

  /**
   * Asserts that the page body does not overflow horizontally beyond `maxOverflowPx`.
   */
  public async assertNoHorizontalOverflow(maxOverflowPx = 2): Promise<void> {
    const metrics = await measureHorizontalOverflow(this.page);
    expect(
      metrics.overflowPx,
      `Expected horizontal overflow <= ${maxOverflowPx}px, got ${metrics.overflowPx}px (scrollWidth=${metrics.scrollWidth}, clientWidth=${metrics.clientWidth})`,
    ).toBeLessThanOrEqual(maxOverflowPx);
  }

  protected async clickWhenReady(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
    await expect(locator).toBeEnabled();
    await locator.click();
  }
}
