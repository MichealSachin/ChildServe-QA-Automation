export const OPENEMR_ROUTES = {
  LOGIN: 'interface/login/login.php',
  MAIN_TABS: 'interface/main/tabs/main.php',
  PATIENT_NEW_SEARCH: 'interface/new/new.php',
  PATIENT_FINDER: 'interface/main/finder/dynamic_finder.php',
  CALENDAR: 'interface/main/calendar/index.php',
} as const;

export const TIMEOUTS = {
  NAVIGATION_MS: 30_000,
  FRAME_LOAD_MS: 30_000,
  ACTION_MS: 15_000,
  DIALOG_MS: 4_000,
} as const;

export const PATIENT_TITLES = ['Unassigned', 'Mr.', 'Mrs.', 'Ms.', 'Dr.'] as const;

export const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  E2E: '@e2e',
  P0: '@p0',
  P1: '@p1',
  AUTH: '@auth',
  PATIENT_SEARCH: '@patient-search',
  PATIENT_REGISTRATION: '@patient-registration',
  CALENDAR: '@calendar',
  RESPONSIVE: '@responsive',
  CROSS_BROWSER: '@cross-browser',
  ERROR_HANDLING: '@error-handling',
  A11Y: '@a11y',
  SECURITY: '@security',
  API: '@api',
  INTEGRATION: '@integration',
} as const;
