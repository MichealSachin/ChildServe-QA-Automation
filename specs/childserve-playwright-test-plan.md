# ChildServe QA Automation Playwright Test Plan

## Application Overview

Comprehensive Playwright test plan for the OpenEMR demo used by the ChildServe QA Automation portfolio. Covers login/logout, patient workflows, registration and search where available, validation, security, responsiveness, accessibility, and framework organization.

## Test Scenarios

### 1. P0 - Release Smoke and Authentication

**Seed:** `tests/seed.spec.ts`

#### 1.1. AUT-001 Login page baseline

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Start a fresh browser context and navigate to https://demo.openemr.io/openemr/interface/login/login.php?site=default.
    - expect: The page title and login form render without a blocking application error.
    - expect: Username and Password are visible and accessible as role textbox/password controls.
    - expect: Language and Facility controls are visible where enabled.
    - expect: Login is visible and enabled.
    - expect: The acknowledgment/licensing link is present.
  2. Inspect keyboard focus and tab order.
    - expect: Tab order reaches Username, Password, Language, Facility, Login, and informational links in a logical order.
    - expect: Each control exposes an accessible name and visible focus indicator.

#### 1.2. AUT-002 Valid login and landing state

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Navigate to the login URL and enter synthetic credentials admin/pass.
    - expect: Both fields accept input and Password content is not exposed as plain text.
  2. Click Login.
    - expect: Navigation leaves the login route and reaches main/tabs/main.php.
    - expect: The main application navigation is rendered.
    - expect: No authentication error remains visible.
  3. Reload the landing page once.
    - expect: The session remains stable or the application presents its normal authenticated state; unexpected data-loss or logout is recorded.

#### 1.3. AUT-003 Invalid credentials

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. With fresh state, enter a known invalid username and password, then click Login.
    - expect: Login is rejected.
    - expect: A clear error or authentication message is displayed.
    - expect: The user remains on the login experience or an allowed error page.
    - expect: No main patient navigation is available.
    - expect: Password is not echoed in the URL or page text.
  2. Repeat with an invalid username and a valid password, and with a valid username and an invalid password.
    - expect: All cases are rejected consistently.

#### 1.4. AUT-004 Required-field and whitespace validation

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Submit empty Username and Password fields.
    - expect: Submission is not authenticated.
    - expect: A native or application validation message identifies required input.
    - expect: No console-level exception occurs.
  2. Enter whitespace-only values or submit a password containing only whitespace.
    - expect: The application rejects or normalizes the input consistently; successful authentication must not occur.

#### 1.5. AUT-005 Language and facility controls

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Change Language to an available non-default language, enter invalid credentials, and submit.
    - expect: The control is selectable and the selected value is maintained or its submitted behavior is documented.
    - expect: No application crash or localization failure occurs.
    - expect: This scenario does not assert an unsupported translation coverage beyond the demo.
  2. Change Facility to an available facility and complete a valid login.
    - expect: Facility selection is accepted and the post-login state reflects or preserves the selection according to product behavior.

#### 1.6. AUT-006 Logout

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Log in successfully, open the logout/user control, and select Logout if present.
    - expect: The session ends and login is restored.
    - expect: Back navigation or browser history cannot expose an authenticated workflow as a usable state.
    - expect: Protected patient routes redirect or require reauthentication.

#### 1.7. AUT-007 Unauthorized/direct URL protection

**File:** `tests/authentication.spec.ts`

**Steps:**
  1. Using a fresh unauthenticated context, open a known protected Patient New/Search or main-tabs URL.
    - expect: The application redirects to login or presents an access-denied state.
    - expect: No patient data or authenticated controls are exposed in place of the login requirement.

### 2. P0 - Patient Search and Registration

**Seed:** `tests/seed.spec.ts`

#### 2.1. PAT-001 Patient menu and New/Search navigation

**File:** `tests/patient-search.spec.ts`

**Steps:**
  1. Create a fresh context, log in with admin/pass, dismiss only known non-blocking dialogs, open Patient in the main frame, and click New/Search.
    - expect: The patient form is reached without navigation ambiguity.
    - expect: A 'Search or Add Patient' heading is visible inside the patient iframe.
    - expect: The main frame remains operational and the patient frame loads within a bounded timeout.

#### 2.2. PAT-002 Patient search with a valid synthetic Patient ID

**File:** `tests/patient-search.spec.ts`

**Steps:**
  1. Open New/Search and locate the patient ID search field in the patient frame.
    - expect: The field is visible and usable.
  2. Enter a documented valid synthetic Patient ID known to exist in the demo and submit search.
    - expect: Exactly or plausibly matching patient rows/results are returned.
    - expect: No unrelated patient record is exposed.
    - expect: Selected result details are consistent with the supplied ID.

#### 2.3. PAT-003 Patient search with invalid or nonnumeric IDs

**File:** `tests/patient-search.spec.ts`

**Steps:**
  1. Run separate searches for a guaranteed nonexistent alphanumeric ID, a numeric string below normal range, and a special-character-only value.
    - expect: No real or false match is returned.
    - expect: The application returns a normal no-results message or validation message.
    - expect: No script, SQL, or server error is exposed.
    - expect: Malformed input does not alter or create records.

#### 2.4. PAT-004 Empty patient ID search

**File:** `tests/patient-search.spec.ts`

**Steps:**
  1. Leave Patient ID empty and activate Search.
    - expect: The application either performs an explicit empty-search validation or follows a documented no-filter behavior.
    - expect: Ambiguous behavior is treated as a requirement clarification, not silently passed.
    - expect: No unbounded patient dataset should be returned unexpectedly.

#### 2.5. PAT-005 Demographics search and partial/trimmed input

**File:** `tests/patient-search.spec.ts`

**Steps:**
  1. Search by a synthetic first name, last name, or name fragment; repeat with leading/trailing spaces and mixed case where supported.
    - expect: Matching behavior is consistent with a documented search rule.
    - expect: Leading/trailing whitespace is ignored or clearly rejected.
    - expect: No unexpected wildcard or cross-user data exposure occurs.

#### 2.6. REG-001 Create synthetic patient successfully

**File:** `tests/patient-registration.spec.ts`

**Steps:**
  1. Open New/Search and add a new patient using only synthetic data, including required name and demographic fields visible in the form.
    - expect: A patient ID or created-record confirmation is produced.
    - expect: Entered values remain consistent after Save.
    - expect: No real patient or sensitive data is used.
  2. Search for the newly created ID and reopen the record.
    - expect: The new record is retrievable and core fields match the submitted data.

#### 2.7. REG-002 Required field and malformed field validation

**File:** `tests/patient-registration.spec.ts`

**Steps:**
  1. Submit a new patient form with one required field omitted and repeat with malformed date, email, or phone values where those fields exist.
    - expect: Save is blocked or appropriate field-level validation appears.
    - expect: No patient record is created.
    - expect: Focus or an announced error identifies the first invalid control.
    - expect: Native/browser and application validation are not bypassed.

#### 2.8. REG-003 Age boundary validation

**File:** `tests/patient-registration.spec.ts`

**Steps:**
  1. Create a disposable synthetic patient form and test negative age, 0, 135, and a realistic maximum/next boundary only if an age field is available.
    - expect: Negative and implausibly high values are rejected.
    - expect: Boundary behavior matches a confirmed requirement; the known report BUG_PAT_001 is not considered verified unless actually observed.
    - expect: No patient record is created for invalid values.

#### 2.9. REG-004 Cancel or close unsaved form

**File:** `tests/patient-registration.spec.ts`

**Steps:**
  1. Enter synthetic data and then choose Cancel/Close or navigate away.
    - expect: The application prevents accidental navigation, clears the form, or follows its documented unsaved-change behavior consistently.
    - expect: No unintended saved patient is created.

#### 2.10. REG-005 Add additional address and inactive checkbox

**File:** `tests/patient-registration.spec.ts`

**Steps:**
  1. Open the patient form Contact section, expand Additional Addresses, and locate the Show Inactive checkbox.
    - expect: The section and checkbox expose clear labels and role/checked state.
    - expect: Checking and unchecking changes the list as intended.
    - expect: Keyboard activation works.

### 3. P1 - Cross-Browser, Responsiveness, and Error Handling

**Seed:** `tests/seed.spec.ts`

#### 3.1. RESP-001 Login at desktop, tablet, and mobile widths

**File:** `tests/responsive.spec.ts`

**Steps:**
  1. Open login at 1440x900, 1024x768, 768x1024, 390x844, and 360x640.
    - expect: Content has no clipped controls, horizontal page overflow, or inaccessible fixed overlays.
    - expect: Inputs, dropdowns, and Login remain operable.
    - expect: At narrow widths, the acknowledgment link remains reachable.

#### 3.2. RESP-002 Authenticated shell and patient frame responsiveness

**File:** `tests/responsive.spec.ts`

**Steps:**
  1. Log in and open New/Search at desktop and mobile widths.
    - expect: Navigation remains visible or is replaced by a usable responsive menu.
    - expect: The patient frame scrolls internally and/or the page responsively reflows without overlap.
    - expect: Critical Save, Search, Cancel, and section controls remain reachable.

#### 3.3. BROWSER-001 Critical workflow in Chromium, Firefox, and WebKit

**File:** `tests/browser-compatibility.spec.ts`

**Steps:**
  1. Run login, patient navigation, and a read-only valid-ID search in each configured project.
    - expect: The workflow completes or fails only for a demonstrated environment-specific compatibility issue.
    - expect: Locators are role/frame based rather than browser-specific layout dependencies.

#### 3.4. ERR-001 Network and application error behavior

**File:** `tests/error-handling.spec.ts`

**Steps:**
  1. Use Playwright routing only in isolated tests to abort one login or patient-frame request and restore it in a subsequent retry.
    - expect: The UI fails predictably without a false successful login or patient result.
    - expect: The application or test shows an understandable loading/error state.
    - expect: No stale record or stale frame is used after navigation.
  2. Observe browser console and failed network requests during normal login and patient navigation.
    - expect: No uncaught JavaScript exception or unexpected 4xx/5xx is accepted as a pass.
    - expect: Known third-party or demo-server noise is classified and documented rather than globally ignored.

#### 3.5. A11Y-001 Login accessibility smoke

**File:** `tests/accessibility.spec.ts`

**Steps:**
  1. Inspect the login page using roles, labels, heading/region structure, and keyboard navigation.
    - expect: Username, Password, Language, Facility, and Login have accessible names.
    - expect: No keyboard trap occurs.
    - expect: Focus is visible and moving focus does not trigger unexpected submission.
    - expect: If automated axe tooling is later added, no serious/critical violations are introduced.

#### 3.6. A11Y-002 Patient form accessibility and frame handling

**File:** `tests/accessibility.spec.ts`

**Steps:**
  1. Navigate to Patient/New/Search and inspect the iframe with keyboard and screen-reader semantics.
    - expect: The 'Search or Add Patient' content and form controls have names.
    - expect: Checkboxes expose checked state and labels.
    - expect: Expandable sections expose aria-expanded state.
    - expect: Dialogs and validation messages are keyboard reachable and associated with controls where applicable.

### 4. P1 - Session, Security, and Regression Integrity

**Seed:** `tests/seed.spec.ts`

#### 4.1. SEC-001 Password field and masking

**File:** `tests/security.spec.ts`

**Steps:**
  1. Enter a synthetic password and inspect DOM value exposure and screenshot/snapshot behavior.
    - expect: The control is password-masked in the UI.
    - expect: The password is not printed in URL, success text, or normal accessibility snapshot.
    - expect: Trace or artifacts contain no real secret if credentials are environment-managed.

#### 4.2. SEC-001 Injection-style input safety

**File:** `tests/security.spec.ts`

**Steps:**
  1. Use a benign search string such as <script>CHILDServe_TEST</script>, a quote string, and a SQL syntax fragment in the read-only patient search field.
    - expect: No script executes, no DOM element named from the string is created, and no database error or injection indicator is exposed.
    - expect: The application displays normal validation/no-results behavior.

#### 4.3. SEC-003 Session isolation

**File:** `tests/security.spec.ts`

**Steps:**
  1. Run authenticated and unauthenticated contexts in parallel, and sign out in one context.
    - expect: Authentication state is isolated between browser contexts.
    - expect: Logout in one context does not invalidate unrelated test contexts merely because of shared browser storage; the app/session behavior is documented.
    - expect: No synthetic patient data is modified by the isolated context.
