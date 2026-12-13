# Automation Framework Architecture, POM, API & MCP Guide

## 1. Architecture Overview
The framework uses **Playwright + Strict TypeScript** with a layered Page Object Model (POM), custom fixtures, reusable components, externalized test data, and `APIRequestContext` integration:
- `config/` — environment settings ([env.config.ts](file:///D:/Learn/ChildServe-QA-Automation/config/env.config.ts)) and constants ([constants.ts](file:///D:/Learn/ChildServe-QA-Automation/config/constants.ts))
- `types/` — domain TypeScript interfaces ([openemr.types.ts](file:///D:/Learn/ChildServe-QA-Automation/types/openemr.types.ts))
- `pages/` — base abstractions (`BasePage`, `BaseFrameComponent`), reusable UI components (`TopNavComponent`, `ModalDialogComponent`), and page objects (`LoginPage`, `MainShellPage`, `PatientNewSearchPage`, `PatientFinderPage`, `PatientSummaryPage`, `CalendarPage`)
- `fixtures/` — custom Playwright `test.extend` fixtures ([openemr.fixtures.ts](file:///D:/Learn/ChildServe-QA-Automation/fixtures/openemr.fixtures.ts))
- `utils/` — runtime diagnostics, focus/overflow helpers ([testHelpers.ts](file:///D:/Learn/ChildServe-QA-Automation/utils/testHelpers.ts)), and structured logger ([logger.ts](file:///D:/Learn/ChildServe-QA-Automation/utils/logger.ts))
- `test-data/` — synthetic patient generators ([patients.data.ts](file:///D:/Learn/ChildServe-QA-Automation/test-data/patients.data.ts)), JSON data-driven cases ([search-cases.json](file:///D:/Learn/ChildServe-QA-Automation/test-data/search-cases.json)), and upload sample ([sample.txt](file:///D:/Learn/ChildServe-QA-Automation/test-data/sample.txt))
- `API-Testing/` — `OpenEmrApiClient`, runtime JSON schema validators, and API test datasets

## 2. Page Object Model (POM) Design
- **`BasePage`**: Encapsulates top-level page navigation, URL assertions, reload/back actions, viewport sizing, and horizontal overflow checks.
- **`BaseFrameComponent`**: Solves OpenEMR's multi-iframe tab architecture (including in-place iframe navigation where `<iframe src>` does not update) by polling live `frame.url()` and tagging the active `<iframe>` with `data-pom-frame`.
- **Component Composition**: `MainShellPage` composes `TopNavComponent` and `ModalDialogComponent` rather than duplicating header or dialog logic.

## 3. Custom Fixtures Documentation
[fixtures/openemr.fixtures.ts](file:///D:/Learn/ChildServe-QA-Automation/fixtures/openemr.fixtures.ts) injects:
- `loginPage`, `mainShellPage`, `patientNewSearchPage`, `patientFinderPage`, `patientSummaryPage`, `calendarPage`
- `authenticatedShell` — logs in with configured credentials and dismisses non-blocking startup dialogs automatically.
- `diagnostics` — captures `pageerror`, `console.error`, and HTTP `>= 400` responses (classifying known demo noise separately).
- `logger` — scoped `FrameworkLogger` bound to the current test title.

## 4. Test Data & Environment Configuration
- Credentials and base URL are read from `OPENEMR_BASE_URL`, `OPENEMR_USERNAME`, and `OPENEMR_PASSWORD` in [env.config.ts](file:///D:/Learn/ChildServe-QA-Automation/config/env.config.ts) with synthetic demo defaults.
- All created records use `createSyntheticPatientData()` with unique timestamps to avoid colliding on the shared demo server.

## 5. API Testing Strategy
- Uses Playwright `APIRequestContext` via [OpenEmrApiClient.ts](file:///D:/Learn/ChildServe-QA-Automation/API-Testing/clients/OpenEmrApiClient.ts).
- Validates HTTP status codes, `content-type` headers, runtime JSON schemas ([patient.schema.ts](file:///D:/Learn/ChildServe-QA-Automation/API-Testing/schemas/patient.schema.ts)), unauthenticated denial, and boundary inputs.
- Probes `/oauth2/default/token` safely without assuming OAuth2 client registration is enabled on the public demo.

## 6. MCP & AI Integration Evaluation
- **What MCP Is:** Model Context Protocol (configured in [.mcp.json](file:///D:/Learn/ChildServe-QA-Automation/.mcp.json) for `@playwright/mcp`) allows AI coding agents in VS Code to inspect live accessibility snapshots during test authoring.
- **Role in This Project:** Useful during *authoring and debugging* to discover OpenEMR's iframe structure and ARIA roles.
- **Architectural Boundary:** MCP is **not required** to execute Playwright tests and remains completely decoupled from `pages/`, `fixtures/`, and `tests/`. All automated suites run deterministically via standard Playwright Test Runner (`npx playwright test`).
