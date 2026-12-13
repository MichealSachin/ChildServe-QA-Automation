import { expect, type Frame, type Locator, type Page } from '@playwright/test';
import { envConfig } from '../../config/env.config.js';
import { waitForFrameByUrl } from '../../utils/testHelpers.js';

/**
 * Component encapsulating OpenEMR modal dialogs, iframe overlays, and native browser dialogs.
 */
export class ModalDialogComponent {
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  public get visibleDialog(): Locator {
    return this.page.getByRole('dialog');
  }

  public get activeBootstrapModal(): Locator {
    return this.page.locator('.modal.show');
  }

  public get closeIframeModalButton(): Locator {
    return this.page.locator('.closeDlgIframe').first();
  }

  /**
   * Dismisses the OpenEMR demo telemetry/registration prompt if it appears after login.
   */
  public async dismissRegistrationPromptIfPresent(timeoutMs = envConfig.timeouts.dialog): Promise<boolean> {
    try {
      await this.visibleDialog.waitFor({ state: 'visible', timeout: timeoutMs });
      const askLaterBtn = this.visibleDialog.getByRole('button', {
        name: 'Ask again later',
        exact: true,
      });
      if (await askLaterBtn.isVisible()) {
        await askLaterBtn.click();
        await expect(this.visibleDialog).toBeHidden({ timeout: 5_000 }).catch(() => undefined);
        return true;
      }
    } catch {
      // Non-blocking dialog did not appear in this demo session.
    }
    return false;
  }

  /**
   * Waits for a modal iframe matching `urlFragment` (e.g., `patient_select.php` or `new_search_popup.php`).
   */
  public async waitForModalFrame(urlFragment: string, timeoutMs = envConfig.timeouts.frameLoad): Promise<Frame> {
    return waitForFrameByUrl(this.page, urlFragment, timeoutMs);
  }

  /**
   * Closes an open OpenEMR dialog iframe modal (`dlgopen`) cleanly.
   */
  public async closeIframeModal(): Promise<void> {
    if (await this.closeIframeModalButton.isVisible().catch(() => false)) {
      await this.closeIframeModalButton.click();
      return;
    }
    const fallbackClose = this.activeBootstrapModal.locator('button.close, button:has-text("Close")').first();
    if (await fallbackClose.isVisible().catch(() => false)) {
      await fallbackClose.click();
    }
  }

  /**
   * Runs an action while capturing and accepting any native browser alert/confirm dialog.
   */
  public async captureNativeDialogDuring(action: () => Promise<void>, waitMs = 1_500): Promise<string | null> {
    let dialogMessage: string | null = null;
    const handler = async (dialog: { message: () => string; accept: () => Promise<void> }) => {
      dialogMessage = dialog.message();
      await dialog.accept();
    };
    this.page.once('dialog', handler);
    await action();
    await this.page.waitForTimeout(waitMs);
    this.page.off('dialog', handler);
    return dialogMessage;
  }
}
