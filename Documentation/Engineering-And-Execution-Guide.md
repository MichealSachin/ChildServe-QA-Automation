# Engineering Standards, CI/CD, Reporting & Execution Guide

## 1. Coding Standards
- **Strict TypeScript:** All code must pass `npm run build:ts` (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `verbatimModuleSyntax: true`).
- **Locators:** Prefer Playwright user-facing locators (`getByRole`, `getByLabel`, `getByText`) and stable IDs over brittle CSS chains.
- **Test Independence:** Every spec must be runnable standalone without depending on state left by another spec.
- **No Hardcoded Secrets:** Use environment variables via [env.config.ts](file:///D:/Learn/ChildServe-QA-Automation/config/env.config.ts).

## 2. Git Workflow
- Develop features/fixes on dedicated branches (e.g., `feature/api-tests`, `fix/pom-frame-locator`).
- Run `npm run build:ts` before committing.
- Keep `node_modules/`, `test-results/`, `playwright-report/`, `.playwright-mcp/`, and `debug.log` untracked via [.gitignore](file:///D:/Learn/ChildServe-QA-Automation/.gitignore).

## 3. CI/CD Documentation
- **GitHub Actions ([.github/workflows/playwright.yml](file:///D:/Learn/ChildServe-QA-Automation/.github/workflows/playwright.yml)):** Runs `npm run build:ts` first, then executes the selected suite (`smoke`, `regression`, `api`, or `all`), and uploads `playwright-report/` and `test-results/` as workflow artifacts for 14 days. Configure `OPENEMR_USERNAME` / `OPENEMR_PASSWORD` in repository Secrets if targeting a private instance.
- **Jenkins ([Jenkinsfile](file:///D:/Learn/ChildServe-QA-Automation/Jenkinsfile)):** Declarative pipeline with `TEST_SUITE` parameter, TypeScript check, JUnit XML publishing (`test-results/junit.xml`), and HTML report archiving.

## 4. Reporting Guide
`playwright.config.ts` generates:
- **Console List Reporter** for immediate terminal feedback
- **HTML Report** (`playwright-report/index.html`) — open with `npm run test:report`
- **JSON Report** (`test-results/results.json`) — machine-readable summary
- **JUnit XML** (`test-results/junit.xml`) — CI/CD test trend integration
- **Failure Evidence:** Screenshots (`only-on-failure`), Videos (`retain-on-failure`), and Traces (`on-first-retry`, view with `npx playwright show-trace <path-to-trace.zip>`).

## 5. Troubleshooting Guide
- **Shared Demo Latency/Timeouts:** `workers: 1` is configured in `playwright.config.ts` to prevent session collisions on `demo.openemr.io`. If the public demo is temporarily slow, re-run with `--retries=2`.
- **OpenEMR `main.php` Reload Redirect:** Hard-reloading `main.php?token_main=...` can redirect to `login.php` due to OpenEMR's single-use tab token; `AUT-002` explicitly records this behavior.
- **TypeScript Import Errors:** Because `tsconfig.json` uses `"module": "nodenext"`, relative imports in `.ts` files must use `.js` extensions (e.g., `'../config/env.config.js'`).

## 6. Manual Execution Guide
Run these commands manually from the VS Code terminal:
```bash
# Static TypeScript check
npm run build:ts

# Run all suites on Chromium
npx playwright test --project=chromium

# Run tagged Smoke / Regression / E2E suites
npx playwright test --grep @smoke --project=chromium
npx playwright test --grep @regression --project=chromium
npx playwright test --grep @e2e --project=chromium

# Run by layer
npx playwright test tests/ui --project=chromium
npx playwright test tests/api --project=chromium
npx playwright test tests/integration --project=chromium

# Cross-browser execution (Chromium, Firefox, WebKit)
npx playwright test tests/ui/browser-compatibility.spec.ts

# Open HTML Test Report
npx playwright show-report
```
