import type { EnvironmentConfig } from '../types/openemr.types.js';
import { OPENEMR_ROUTES, TIMEOUTS } from './constants.js';

export type { Credentials, EnvironmentConfig } from '../types/openemr.types.js';

const baseUrl = process.env['OPENEMR_BASE_URL'] ?? 'https://demo.openemr.io/openemr/';
const site = process.env['OPENEMR_SITE'] ?? 'default';
const siteQuery = new URLSearchParams({ site });

export const envConfig: EnvironmentConfig = {
  baseUrl: baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`,
  site,
  routes: {
    login: `${OPENEMR_ROUTES.LOGIN}?${siteQuery}`,
    mainTabs: OPENEMR_ROUTES.MAIN_TABS,
    patientNewSearch: OPENEMR_ROUTES.PATIENT_NEW_SEARCH,
    patientFinder: OPENEMR_ROUTES.PATIENT_FINDER,
    calendar: OPENEMR_ROUTES.CALENDAR,
  },
  credentials: {
    validAdmin: {
      username: process.env['OPENEMR_USERNAME'] ?? 'admin',
      password: process.env['OPENEMR_PASSWORD'] ?? 'pass',
    },
    invalid: {
      username: 'invalid_childserve_user',
      password: 'invalid_childserve_password',
    },
  },
  timeouts: {
    navigation: TIMEOUTS.NAVIGATION_MS,
    frameLoad: TIMEOUTS.FRAME_LOAD_MS,
    action: TIMEOUTS.ACTION_MS,
    dialog: TIMEOUTS.DIALOG_MS,
  },
};
