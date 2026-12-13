import type {
  KnownDemoPatient,
  PatientCreateInput,
  ViewportPreset,
} from '../types/openemr.types.js';

export type { BiologicalSex, PatientCreateInput, KnownDemoPatient } from '../types/openemr.types.js';

export const KNOWN_DEMO_PATIENT: KnownDemoPatient = {
  externalId: '37',
  fullName: 'Abernathy, Helena',
  lastName: 'Abernathy',
  firstName: 'Helena',
  dob: '1968-05-21',
  sex: 'Female',
};

export const SECONDARY_DEMO_PATIENT: KnownDemoPatient = {
  externalId: '1',
  fullName: 'Belford, Phil',
  lastName: 'Belford',
  firstName: 'Phil',
  dob: '1972-02-09',
  sex: 'Male',
};

export const INVALID_SEARCH_INPUTS = {
  nonexistentAlphanumeric: 'CHILDSERVE_NONEXISTENT_999999',
  outOfRangeNumeric: '-999999',
  specialCharactersOnly: '!@#$%^&*()',
} as const;

export const INJECTION_SEARCH_PAYLOADS = [
  '<script>CHILDServe_TEST</script>',
  "'\"`\\",
  "' OR '1'='1",
] as const;

export const VIEWPORT_PRESETS: readonly ViewportPreset[] = [
  { name: 'desktop-wide', width: 1440, height: 900 },
  { name: 'desktop-compact', width: 1024, height: 768 },
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'mobile-modern', width: 390, height: 844 },
  { name: 'mobile-small', width: 360, height: 640 },
] as const;

/**
 * Generates strictly synthetic patient registration data with a unique suffix
 * so concurrent or repeated runs against the shared OpenEMR demo stay isolated.
 */
export function createSyntheticPatientData(
  overrides: Partial<PatientCreateInput> = {},
): PatientCreateInput {
  const uniqueToken = `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`;
  return {
    title: 'Ms.',
    firstName: 'ChildServeSynth',
    middleName: 'QA',
    lastName: `Patient${uniqueToken}`,
    externalId: `CS${uniqueToken}`,
    dob: '2014-06-15',
    sex: 'Female',
    phoneHome: '555-010-2026',
    street: '100 Synthetic Way',
    city: 'Johnston',
    postalCode: '50131',
    ...overrides,
  };
}
