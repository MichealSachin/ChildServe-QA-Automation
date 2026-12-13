# ChildServe QA Automation Project Overview

ChildServe QA Automation is an independent training and portfolio project for testing OpenEMR healthcare workflows with Playwright and TypeScript. It uses the public OpenEMR demo by default and supports a configurable test instance. Tests that create patient records use synthetic data.

## Test coverage

| Area | What the repository covers | Where to start |
| --- | --- | --- |
| UI workflows | Login and logout, patient search and registration, patient details, form validation, and calendar view switching. | [UI specs](../tests/ui) |
| UI quality and browser coverage | Keyboard and accessibility smoke checks, responsive layouts, browser compatibility, form and tab interactions, session isolation, and request failure recovery. | [UI specs](../tests/ui) |
| API | Login endpoint response, authenticated patient finder responses, JSON schema checks, access controls, boundary cases, and REST and OAuth availability checks. | [API specs](../tests/api/openemr-api.spec.ts) |
| UI and API integration | Create a synthetic patient in the UI and check its finder API response. Compare a known patient record between the API and the UI. | [Integration specs](../tests/integration/ui-api-patient.spec.ts) |
| Manual QA | Requirements, scenarios, test cases, traceability matrix, and a reported date-of-birth validation defect. | [Manual testing](../Manual-Testing) · [Defect report](../Defect-Reports/BUG_PAT_001.md) |
| Database validation | Reference SQL for data quality and integrity. Running the queries requires a local or staging database with authorized read-only access. | [Database strategy](../Database-Testing/Database-Testing-Strategy.md) |

The public demo is shared, so records may change or reset between runs. Several checks depend on known demo records. Provide equivalent synthetic fixtures when running those checks against a different OpenEMR instance.

## How the framework fits together

1. Playwright discovers tests under `tests/` and selects a browser project from `playwright.config.ts`. The configuration reads the OpenEMR target from `config/env.config.ts`. [Playwright configuration](../playwright.config.ts) · [Environment configuration](../config/env.config.ts)
2. Fixtures supply page objects and diagnostics. For tests that need a signed-in session, the `authenticatedShell` fixture opens the login page and signs in before giving the test a `MainShellPage`. [Fixtures](../fixtures/openemr.fixtures.ts)
3. Page objects hold selectors and actions for OpenEMR screens. Shared components handle main navigation and dialogs. Frame objects handle screens that OpenEMR renders inside the tabbed workspace. [Architecture guide](Framework-Architecture.md)
4. The API client uses Playwright's `APIRequestContext`. Integration specs can reuse a browser context's authenticated session for API calls and validate patient finder responses against a runtime schema. [API client and schemas](../API-Testing)
5. Test data supplies generated patients, fixed demo records, and data-driven search inputs. [Test data](../test-data)

## Configure the target

Set the environment variables before running a suite when using a different OpenEMR instance. The automation accepts a base URL with or without a trailing slash and uses the configured site for browser login, API login, REST, and OAuth.

| Variable | Purpose | Demo default |
| --- | --- | --- |
| `OPENEMR_BASE_URL` | Installation URL, including any subdirectory | `https://demo.openemr.io/openemr/` |
| `OPENEMR_SITE` | OpenEMR site ID | `default` |
| `OPENEMR_USERNAME` | Login user for the test environment | `admin` |
| `OPENEMR_PASSWORD` | Login password for the test environment | `pass` |

## Run the project

From the repository root in PowerShell, install the locked dependencies and Playwright browsers, then run the static check.

~~~powershell
npm.cmd ci
npx.cmd playwright install chromium firefox webkit
npm.cmd run build:ts
~~~

Choose a suite for the configured test environment.

| Command | Scope |
| --- | --- |
| `npm.cmd run test:smoke` | Tests tagged `@smoke` on Chromium, including authentication, patient search, and registration. |
| `npm.cmd run test:ui` | UI suite on Chromium. |
| `npm.cmd run test:api` | API suite in the Chromium project. |
| `npm.cmd run test:integration` | UI and API integration on Chromium. |
| `npm.cmd run test:regression` | Tests tagged `@regression` on Chromium. |
| `npm.cmd run test:cross-browser` | Browser compatibility spec on Chromium, Firefox, and WebKit. |
| `npm.cmd run test:all-projects` | All configured tests across the three browser projects. |

Open the HTML report after a suite run with `npm.cmd run test:report`. The runner writes HTML under `playwright-report/` and JSON and JUnit XML under `test-results/`. The configuration captures screenshots and retains video on failure, and collects traces on the first retry. The repository includes a GitHub Actions workflow and a Jenkins pipeline for automated runs. [Engineering and execution guide](Engineering-And-Execution-Guide.md)

## Supporting documents

- Planned scope, test scenarios, and quality approach. [Project scope](Project-Scope.md) · [Test plan](Test-Plan.md) · [Test strategy](Test-Strategy.md) · [Detailed scenarios](../specs/childserve-playwright-test-plan.md)
- Executed checks for the login configuration change, including expected output and PowerShell instructions. [OpenEMR Login Configuration Verification](../Test-Reports/OpenEMR-Login-Configuration-Verification.md)
