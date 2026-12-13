export type BiologicalSex = 'Unassigned' | 'Female' | 'Male' | 'Unknown';
export type PatientTitle = 'Unassigned' | 'Mr.' | 'Mrs.' | 'Ms.' | 'Dr.';

export interface Credentials {
  readonly username: string;
  readonly password: string;
}

export interface EnvironmentConfig {
  readonly baseUrl: string;
  readonly site: string;
  readonly routes: {
    readonly login: string;
    readonly mainTabs: string;
    readonly patientNewSearch: string;
    readonly patientFinder: string;
    readonly calendar: string;
  };
  readonly credentials: {
    readonly validAdmin: Credentials;
    readonly invalid: Credentials;
  };
  readonly timeouts: {
    readonly navigation: number;
    readonly frameLoad: number;
    readonly action: number;
    readonly dialog: number;
  };
}

export interface PatientCreateInput {
  readonly title?: PatientTitle;
  readonly firstName: string;
  readonly middleName?: string;
  readonly lastName: string;
  readonly externalId?: string;
  readonly dob: string;
  readonly sex: BiologicalSex;
  readonly phoneHome?: string;
  readonly phoneCell?: string;
  readonly street?: string;
  readonly city?: string;
  readonly postalCode?: string;
}

export interface KnownDemoPatient {
  readonly externalId: string;
  readonly fullName: string;
  readonly lastName: string;
  readonly firstName: string;
  readonly dob: string;
  readonly sex: string;
}

export interface ViewportPreset {
  readonly name: string;
  readonly width: number;
  readonly height: number;
}

export interface NetworkFailureRecord {
  readonly url: string;
  readonly status: number;
  readonly method: string;
  readonly classification: 'application' | 'known-demo-noise';
}
