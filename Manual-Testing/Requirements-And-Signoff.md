# Manual Testing: Requirements, Traceability & Release Sign-Off

## 1. Business Requirements (BR)
- **BR-01:** Clinic staff must authenticate securely before accessing any clinical or patient data.
- **BR-02:** Staff must be able to search existing patients accurately by Patient/External ID or demographics.
- **BR-03:** Staff must be able to register new patients with validated required demographic fields.
- **BR-04:** Patient scheduling and calendar views must be accessible to authorized clinical users.

## 2. Functional Requirements (FR)
- **FR-01 (Authentication):** Login form validates credentials, masks password input, supports language selection, handles logout, and blocks unauthorized direct URL access (`AUT-001`..`AUT-007`).
- **FR-02 (Patient Search):** Patient Finder (`dynamic_finder.php`) and `New/Search` support ID and demographic queries, exact matching, empty-search pagination, and safe no-match handling (`PAT-001`..`PAT-005`, `DDT-001`..`DDT-006`).
- **FR-03 (Patient Registration):** `New/Search` enforces required fields (`First Name`, `Last Name`, `DOB`, `Birth Sex`), duplicate-check confirmation, cancellation without persistence, and Contact/Additional Addresses controls (`REG-001`..`REG-005`).
- **FR-04 (Calendar):** Calendar module loads appointments and switches between `Day`, `Week`, and `Month` views (`CAL-001`).
- **FR-05 (API):** Web-session AJAX endpoints return valid JSON schemas for authorized queries and deny unauthenticated access (`API-001`..`API-005`).

## 3. Non-Functional Requirements (NFR)
- **NFR-01 (Responsiveness):** Login and authenticated patient workflows remain operable without horizontal overflow across desktop (`1440x900`, `1024x768`), tablet (`768x1024`), and mobile (`390x844`, `360x640`) viewports (`RESP-001`, `RESP-002`).
- **NFR-02 (Cross-Browser):** Critical workflows execute across Chromium, Firefox, and WebKit (`BROWSER-001`).
- **NFR-03 (Accessibility):** Controls expose accessible names, logical keyboard Tab order, `aria-expanded` states, and checkbox labels (`A11Y-001`, `A11Y-002`).
- **NFR-04 (Security):** Passwords remain masked; injection payloads do not execute scripts or expose SQL/PHP errors; browser contexts isolate sessions (`SEC-001`..`SEC-003`).
- **NFR-05 (Reliability):** Network failures degrade predictably and normal navigation emits zero uncaught page errors (`ERR-001a`, `ERR-001b`).

## 4. Extended Requirement Traceability Matrix (RTM)

| Req ID | Scenario / Coverage | Automated Spec(s) | Test Type |
|---|---|---|---|
| FR-01 | Login, Logout, Auth Guard | `tests/ui/authentication.spec.ts` (`AUT-001`..`AUT-007`) | Smoke, Negative, Security |
| FR-02 / REQ_PAT_001 | Patient Search (ID, Name, Empty, Invalid) | `tests/ui/patient-search.spec.ts`, `tests/ui/data-driven-search.spec.ts` | Positive, Negative, BVA, DDT |
| FR-03 | Patient Registration & Validation | `tests/ui/patient-registration.spec.ts` (`REG-001`..`REG-005`) | Positive, Negative, BVA |
| FR-04 | Calendar View Switching | `tests/ui/calendar.spec.ts` (`CAL-001`) | Functional |
| FR-05 | HTTP/AJAX API Validation & Integration | `tests/api/openemr-api.spec.ts`, `tests/integration/ui-api-patient.spec.ts` | API, E2E Integration |
| NFR-01..05 | Responsive, Cross-Browser, A11y, Security, Error | `responsive.spec.ts`, `browser-compatibility.spec.ts`, `accessibility.spec.ts`, `security.spec.ts`, `error-handling.spec.ts` | Non-Functional |

## 5. Release Sign-Off Template
- **Release Candidate:** OpenEMR Demo Portfolio Suite
- **Sign-Off Status:** Pending Manual Execution
- **Criteria:** `npm run build:ts` passes; Smoke (`@smoke`), Regression (`@regression`), and API (`@api`) suites executed and reviewed in [Test-Execution-Report.md](file:///D:/Learn/ChildServe-QA-Automation/Test-Reports/Test-Execution-Report.md).
