import { expect, type Locator, type Page } from '@playwright/test';
import { envConfig, type Credentials } from '../config/env.config.js';
import { BasePage } from './base/BasePage.js';
import { MainShellPage } from './MainShellPage.js';

export interface LoginOptions {
  readonly languageLabel?: string;
  readonly facilityLabel?: string;
}

/**
 * Page Object for the OpenEMR Login view (`interface/login/login.php`).
 */
export class LoginPage extends BasePage {
  public readonly usernameInput: Locator;
  public readonly passwordInput: Locator;
  public readonly languageSelect: Locator;
  public readonly facilitySelect: Locator;
  public readonly loginButton: Locator;
  public readonly acknowledgmentLink: Locator;
  public readonly errorBanner: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByLabel('Password');
    this.languageSelect = page.locator('select[name="languageChoice"]');
    this.facilitySelect = page.locator('select[name="facility"]');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.acknowledgmentLink = page.getByRole('link', {
      name: /Acknowledgments, Licensing and Certification/i,
    });
    this.errorBanner = page
      .locator('.alert, [role="alert"], .login-failure')
      .filter({ hasText: /invalid|incorrect|failed|error/i })
      .first();
  }

  public async open(): Promise<this> {
    await this.navigateTo(envConfig.routes.login, 'load');
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
    return this;
  }

  public async hasFacilitySelector(): Promise<boolean> {
    return (await this.facilitySelect.count()) > 0 && (await this.facilitySelect.isVisible());
  }

  public async selectLanguage(label: string): Promise<void> {
    await expect(this.languageSelect).toBeVisible();
    await this.languageSelect.selectOption({ label });
  }

  public async selectFacilityIfAvailable(label: string): Promise<boolean> {
    if (await this.hasFacilitySelector()) {
      await this.facilitySelect.selectOption({ label });
      return true;
    }
    return false;
  }

  public async fillCredentials(credentials: Credentials): Promise<void> {
    await this.usernameInput.fill(credentials.username);
    await this.passwordInput.fill(credentials.password);
  }

  public async submitLoginForm(): Promise<void> {
    await this.clickWhenReady(this.loginButton);
  }

  /**
   * Executes a full successful login flow, returning an initialized `MainShellPage`.
   */
  public async loginAs(
    credentials: Credentials = envConfig.credentials.validAdmin,
    options: LoginOptions = {},
  ): Promise<MainShellPage> {
    if (options.languageLabel) {
      await this.selectLanguage(options.languageLabel);
    }
    if (options.facilityLabel) {
      await this.selectFacilityIfAvailable(options.facilityLabel);
    }
    await this.fillCredentials(credentials);
    await this.submitLoginForm();

    const shell = new MainShellPage(this.page);
    await shell.expectAuthenticated();
    await shell.modals.dismissRegistrationPromptIfPresent();
    return shell;
  }

  /**
   * Attempts login expecting rejection (stays on login page with error message).
   */
  public async loginExpectingFailure(
    credentials: Credentials,
    options: LoginOptions = {},
  ): Promise<string> {
    if (options.languageLabel) {
      await this.selectLanguage(options.languageLabel);
    }
    if (options.facilityLabel) {
      await this.selectFacilityIfAvailable(options.facilityLabel);
    }
    await this.fillCredentials(credentials);
    await this.submitLoginForm();
    await expect(this.errorBanner).toBeVisible({ timeout: envConfig.timeouts.navigation });
    return (await this.errorBanner.innerText()).trim();
  }

  public async submitEmpty(): Promise<string> {
    await this.usernameInput.fill('');
    await this.passwordInput.fill('');
    await this.submitLoginForm();
    await expect(this.errorBanner).toBeVisible({ timeout: envConfig.timeouts.navigation });
    return (await this.errorBanner.innerText()).trim();
  }
}
