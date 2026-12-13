# Database Testing Strategy & Environmental Limitations

## 1. Scope & Environmental Constraint
- **Application Under Test:** OpenEMR Demo (`https://demo.openemr.io/openemr/`)
- **Access Status:** Direct MySQL/MariaDB database connectivity is **not available** on the public shared OpenEMR demo environment.
- **Policy:** No database credentials, hostnames, or live DB connections are fabricated in this repository. Automated DB assertions are intentionally omitted until executed against a local or staging OpenEMR instance with authorized read-only credentials.

## 2. Validation Categories Covered
The reference SQL suite in [patient-validation.sql](file:///D:/Learn/ChildServe-QA-Automation/Database-Testing/queries/patient-validation.sql) covers:
1. **UI-vs-DB Consistency:** Comparing `patient_data` (`pid`, `pubpid`, `fname`, `lname`, `DOB`, `sex`) against UI Patient Finder and Medical Record Dashboard values.
2. **NULL & Required Field Checks:** Identifying records with missing `fname`, `lname`, `DOB`, or `sex`.
3. **Duplicate Checks:** Detecting duplicate `pubpid` (External ID) values and duplicate `(fname, lname, DOB)` combinations.
4. **Referential Integrity:** Verifying `form_encounter.pid` links cleanly to `patient_data.pid` via `INNER JOIN` and `LEFT JOIN` orphan checks.
5. **Aggregate Summaries:** Grouping patient counts by demographic attributes (`COUNT`, `GROUP BY`, `HAVING`).

## 3. Enabling Live DB Verification (Local/Staging)
When running against a local Docker/staging OpenEMR database:
1. Provide read-only connection parameters via environment variables (`OPENEMR_DB_HOST`, `OPENEMR_DB_PORT`, `OPENEMR_DB_NAME`, `OPENEMR_DB_USER`, `OPENEMR_DB_PASS`).
2. Execute `Database-Testing/queries/patient-validation.sql` using a MySQL client or a TypeScript `mysql2` test helper to compare UI-created synthetic patients against `patient_data`.
