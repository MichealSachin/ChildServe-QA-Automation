import { expect, type Frame, type FrameLocator, type Page } from '@playwright/test';
import { envConfig } from '../../config/env.config.js';
import { waitForFrameByUrl } from '../../utils/testHelpers.js';

/**
 * Abstract base class for OpenEMR pages hosted inside dynamic tab iframes.
 * Resolves the target iframe by live `frame.url()` (handling in-place iframe navigations
 * where the parent `<iframe src="...">` attribute does not update) and tags the resolved
 * iframe element so `frameLocator` stays bound to the active pane.
 */
export abstract class BaseFrameComponent {
  protected readonly page: Page;
  protected readonly frameSelector: string;
  protected readonly frameUrlFragment: string;
  private readonly frameTag: string;

  constructor(page: Page, frameSelector: string, frameUrlFragment: string) {
    this.page = page;
    this.frameSelector = frameSelector;
    this.frameUrlFragment = frameUrlFragment;
    this.frameTag = frameUrlFragment.replace(/[^a-z0-9]/gi, '_');
  }

  /**
   * Returns a live Playwright FrameLocator bound to the active/visible matching iframe.
   */
  public get frameLocator(): FrameLocator {
    return this.page
      .frameLocator(`iframe[data-pom-frame="${this.frameTag}"]:visible, ${this.frameSelector}`)
      .first();
  }

  /**
   * Waits for the backing Frame object to attach and reach DOM content loaded,
   * tags its host `<iframe>` element, and verifies visibility.
   */
  public async waitForFrameReady(timeoutMs = envConfig.timeouts.frameLoad): Promise<Frame> {
    const frame = await waitForFrameByUrl(this.page, this.frameUrlFragment, timeoutMs);
    const frameEl = await frame.frameElement();
    await frameEl.evaluate((el, tag) => {
      (el as Element).setAttribute('data-pom-frame', tag);
    }, this.frameTag);
    await expect(
      this.page.locator(`iframe[data-pom-frame="${this.frameTag}"]:visible`).first(),
    ).toBeVisible({ timeout: timeoutMs });
    return frame;
  }
}
