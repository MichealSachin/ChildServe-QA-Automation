# ChildServe QA Automation Framework

An enterprise-structured **Playwright + TypeScript** QA Automation portfolio project targeting the **OpenEMR Demo** (`https://demo.openemr.io/openemr/`).

> **Disclaimer:** Independent QA training and portfolio project; not affiliated with the ChildServe organization and uses only synthetic test data.

## Key Capabilities
- **UI Automation (POM):** Layered `BasePage`, `BaseFrameComponent` (live iframe URL tracking), reusable `TopNavComponent` & `ModalDialogComponent`, and domain pages (`LoginPage`, `MainShellPage`, `PatientNewSearchPage`, `PatientFinderPage`, `PatientSummaryPage`, `CalendarPage`).
- **Custom Fixtures & Diagnostics:** Pre-authenticated shell fixture, structured `FrameworkLogger`, and runtime console/network failure classification.
- **API & UI+API Integration:** `OpenEmrApiClient` (`APIRequestContext`), runtime JSON schema validation, and end-to-end UI-to-API consistency tests.
- **Data-Driven & Cross-Browser:** External JSON datasets (`test-data/search-cases.json`) and multi-browser configuration (`chromium`, `firefox`, `webkit`).
- **Database Validation Assets:** Reference SQL integrity/join queries and demo-limitation strategy in `Database-Testing/`.
- **Manual QA & CI/CD:** Requirements, Test Plan, Strategy, RTM, Defect Reports, GitHub Actions (`playwright.yml`), `Jenkinsfile`, and multi-format reporting (HTML, JSON, JUnit, Traces).

## Project Structure
```text
ChildServe-QA-Automation/
├── config/                 # Environment config & constants
├── types/                  # Shared TypeScript domain interfaces
├── pages/                  # Base pages, components & OpenEMR page objects
├── fixtures/               # Custom Playwright fixtures
├── utils/                  # Helpers, diagnostics & structured logger
├── test-data/              # Synthetic factories, JSON datasets & sample upload
├── tests/
│   ├── ui/                 # Functional, responsive, a11y, security & DDT specs
│   ├── api/                # APIRequestContext endpoint & schema tests
│   └── integration/        # End-to-end UI + API consistency tests
├── API-Testing/            # API client, schemas & datasets
├── Database-Testing/       # SQL validation queries & DB strategy
├── Manual-Testing/         # Requirements, Scenarios, Cases, RTM & Sign-off
├── Documentation/          # Scope, Plan, Strategy, Architecture & Guides
├── Defect-Reports/         # Defect documentation
├── Test-Reports/           # Execution & summary report templates
├── Automation/             # Preserved JS/TS fundamentals learning modules
├── .github/workflows/      # GitHub Actions Playwright CI pipeline
├── Jenkinsfile             # Declarative Jenkins pipeline
├── playwright.config.ts
├── tsconfig.json
└── package.json
```

## OpenEMR Target Configuration

The UI and API suites share these environment variables. The defaults target the public OpenEMR demo.

| Variable | Purpose | Default |
| --- | --- | --- |
| `OPENEMR_BASE_URL` | Base URL of the OpenEMR installation, including its path if installed in a subdirectory | `https://demo.openemr.io/openemr/` |
| `OPENEMR_SITE` | OpenEMR site ID for UI login, API login, REST and OAuth | `default` |
| `OPENEMR_USERNAME` | Login username | `admin` |
| `OPENEMR_PASSWORD` | Login password | `pass` |

## Manual Execution Commands
```bash
# 1. Install dependencies & browsers
npm ci
npx playwright install

# 2. TypeScript static check
npm run build:ts

# 3. Run Playwright suites manually
npx playwright test --project=chromium
npx playwright test --grep @smoke --project=chromium
npx playwright test --grep @regression --project=chromium
npx playwright test tests/api --project=chromium
npx playwright test tests/integration --project=chromium
npx playwright test tests/ui/browser-compatibility.spec.ts

# 4. View HTML Report
npx playwright show-report
```
