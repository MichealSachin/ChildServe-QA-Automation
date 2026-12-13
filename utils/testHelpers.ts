import { expect, type Frame, type Locator, type Page, type Response } from '@playwright/test';

export interface NetworkFailureRecord {
  readonly url: string;
  readonly status: number;
  readonly method: string;
  readonly classification: 'application' | 'known-demo-noise';
}

export interface RuntimeDiagnostics {
  readonly pageErrors: string[];
  readonly consoleErrors: string[];
  readonly httpFailures: NetworkFailureRecord[];
  stop: () => void;
}

const KNOWN_DEMO_NOISE_PATTERNS: readonly RegExp[] = [
  /favicon\.ico/i,
  /fonts\.googleapis\.com/i,
  /\.map$/i,
];

function classifyUrl(url: string): 'application' | 'known-demo-noise' {
  return KNOWN_DEMO_NOISE_PATTERNS.some((pattern) => pattern.test(url))
    ? 'known-demo-noise'
    : 'application';
}

/**
 * Attaches listeners for uncaught page exceptions, console errors, and HTTP 4xx/5xx responses.
 */
export function attachRuntimeDiagnostics(page: Page): RuntimeDiagnostics {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const httpFailures: NetworkFailureRecord[] = [];

  const onPageError = (err: Error) => {
    pageErrors.push(err.message);
  };

  const onConsole = (msg: { type: () => string; text: () => string }) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  };

  const onResponse = (response: Response) => {
    const status = response.status();
    if (status >= 400) {
      httpFailures.push({
        url: response.url(),
        status,
        method: response.request().method(),
        classification: classifyUrl(response.url()),
      });
    }
  };

  page.on('pageerror', onPageError);
  page.on('console', onConsole);
  page.on('response', onResponse);

  return {
    pageErrors,
    consoleErrors,
    httpFailures,
    stop: () => {
      page.off('pageerror', onPageError);
      page.off('console', onConsole);
      page.off('response', onResponse);
    },
  };
}

/**
 * Polls `page.frames()` until a frame matching the URL fragment and optional readiness predicate appears.
 */
export async function waitForFrameByUrl(
  page: Page,
  urlPattern: RegExp | string,
  timeoutMs = 30_000,
): Promise<Frame> {
  let matched: Frame | undefined;
  await expect
    .poll(
      () => {
        matched = page.frames().find((frame) => {
          const url = frame.url();
          return typeof urlPattern === 'string'
            ? url.includes(urlPattern)
            : urlPattern.test(url);
        });
        return Boolean(matched);
      },
      {
        timeout: timeoutMs,
        message: `Expected frame matching ${String(urlPattern)} to attach`,
      },
    )
    .toBe(true);

  if (!matched) {
    throw new Error(`Frame matching ${String(urlPattern)} was not found`);
  }
  await matched.waitForLoadState('domcontentloaded').catch(() => undefined);
  return matched;
}

/**
 * Scrolls a target locator cleanly into view inside its scrollable container or iframe.
 */
export async function scrollTargetIntoView(target: Locator): Promise<void> {
  await target.scrollIntoViewIfNeeded();
}

/**
 * Checks whether the current document has horizontal overflow beyond a small tolerance.
 */
export async function measureHorizontalOverflow(page: Page): Promise<{
  readonly scrollWidth: number;
  readonly clientWidth: number;
  readonly overflowPx: number;
}> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      overflowPx: Math.max(0, doc.scrollWidth - doc.clientWidth),
    };
  });
}

/**
 * Inspects the active focused element's tag, accessible metadata, and visibility.
 */
export async function getActiveElementSnapshot(page: Page): Promise<{
  readonly tagName: string;
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly text: string;
  readonly hasVisibleFocusStyle: boolean;
}> {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el) {
      return {
        tagName: '',
        id: '',
        name: '',
        type: '',
        text: '',
        hasVisibleFocusStyle: false,
      };
    }
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const hasOutline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth || '0') > 0;
    const hasBoxShadow = style.boxShadow !== 'none' && style.boxShadow !== '';
    const isInteractiveFocused =
      el !== document.body &&
      el !== document.documentElement &&
      el.matches(':focus') &&
      rect.width > 0 &&
      rect.height > 0;
    return {
      tagName: el.tagName,
      id: el.id,
      name: el.getAttribute('name') ?? '',
      type: el.getAttribute('type') ?? '',
      text: (el.textContent ?? '').trim().slice(0, 60),
      hasVisibleFocusStyle: hasOutline || hasBoxShadow || isInteractiveFocused,
    };
  });
}
