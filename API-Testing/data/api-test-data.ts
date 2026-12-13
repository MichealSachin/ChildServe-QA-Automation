import { envConfig } from '../../config/env.config.js';

const sitePath = encodeURIComponent(envConfig.site);

export const API_ENDPOINTS = {
  LOGIN_PAGE: envConfig.routes.login,
  FINDER_AJAX: 'interface/main/finder/dynamic_finder_ajax.php',
  REST_PATIENT: `apis/${sitePath}/api/patient`,
  OAUTH_TOKEN: `oauth2/${sitePath}/token`,
} as const;

export const API_SEARCH_CASES = {
  validExternalId: '37',
  nonexistentId: 'CHILDSERVE_NONEXISTENT_999999',
  negativeBoundary: '-999999',
  specialChars: '!@#$%^&*()',
} as const;
