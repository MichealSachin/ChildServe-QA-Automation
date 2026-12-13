import { test as base, expect } from '@playwright/test';
import {
  CalendarPage,
  LoginPage,
  MainShellPage,
  PatientFinderPage,
  PatientNewSearchPage,
  PatientSummaryPage,
} from '../pages/index.js';
import { FrameworkLogger } from '../utils/logger.js';
import { attachRuntimeDiagnostics, type RuntimeDiagnostics } from '../utils/testHelpers.js';

export interface OpenEmrFixtures {
  loginPage: LoginPage;
  mainShellPage: MainShellPage;
  patientNewSearchPage: PatientNewSearchPage;
  patientFinderPage: PatientFinderPage;
  patientSummaryPage: PatientSummaryPage;
  calendarPage: CalendarPage;
  authenticatedShell: MainShellPage;
  diagnostics: RuntimeDiagnostics;
  logger: FrameworkLogger;
}

/**
 * Custom Playwright fixtures providing strongly-typed Page Objects,
 * pre-authenticated shell context, structured logging, and runtime diagnostics.
 */
export const test = base.extend<OpenEmrFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  mainShellPage: async ({ page }, use) => {
    await use(new MainShellPage(page));
  },

  patientNewSearchPage: async ({ page }, use) => {
    await use(new PatientNewSearchPage(page));
  },

  patientFinderPage: async ({ page }, use) => {
    await use(new PatientFinderPage(page));
  },

  patientSummaryPage: async ({ page }, use) => {
    await use(new PatientSummaryPage(page));
  },

  calendarPage: async ({ page }, use) => {
    await use(new CalendarPage(page));
  },

  authenticatedShell: async ({ loginPage }, use) => {
    await loginPage.open();
    const shell = await loginPage.loginAs();
    await use(shell);
  },

  diagnostics: async ({ page }, use) => {
    const tracker = attachRuntimeDiagnostics(page);
    await use(tracker);
    tracker.stop();
  },

  logger: async ({}, use, testInfo) => {
    await use(new FrameworkLogger(testInfo.title));
  },
});

export { expect };
