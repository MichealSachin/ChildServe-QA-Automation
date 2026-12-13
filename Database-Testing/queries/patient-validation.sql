-- ============================================================================
-- ChildServe QA Automation - OpenEMR Database Validation Queries (Reference)
-- Note: Public demo (https://demo.openemr.io) does not expose direct SQL access.
-- These queries target standard OpenEMR MySQL/MariaDB schema tables
-- (`patient_data`, `form_encounter`, `lists`, `insurance_data`) for local/staging runs.
-- ============================================================================

-- 1. Basic Patient Lookup & UI-vs-DB Consistency (REQ_PAT_001 / PAT-002)
SELECT
    pid,
    pubpid AS external_id,
    fname AS first_name,
    lname AS last_name,
    DOB,
    sex
FROM patient_data
WHERE pubpid = '37';

-- 2. Required / NULL Field Integrity Check (REG-002)
SELECT
    pid,
    pubpid,
    fname,
    lname,
    DOB,
    sex
FROM patient_data
WHERE fname IS NULL
   OR TRIM(fname) = ''
   OR lname IS NULL
   OR TRIM(lname) = ''
   OR DOB IS NULL
   OR sex IS NULL
   OR TRIM(sex) = '';

-- 3. Duplicate External ID (`pubpid`) Detection
SELECT
    pubpid,
    COUNT(*) AS occurrence_count
FROM patient_data
WHERE pubpid IS NOT NULL
  AND TRIM(pubpid) <> ''
GROUP BY pubpid
HAVING COUNT(*) > 1;

-- 4. Duplicate Demographic Record Check (Name + DOB)
SELECT
    LOWER(TRIM(fname)) AS normalized_fname,
    LOWER(TRIM(lname)) AS normalized_lname,
    DOB,
    COUNT(*) AS duplicate_count
FROM patient_data
GROUP BY LOWER(TRIM(fname)), LOWER(TRIM(lname)), DOB
HAVING COUNT(*) > 1;

-- 5. INNER JOIN: Patients with Active Encounters
SELECT
    p.pid,
    p.pubpid,
    p.fname,
    p.lname,
    e.encounter,
    e.date AS encounter_date,
    e.reason
FROM patient_data AS p
INNER JOIN form_encounter AS e
    ON p.pid = e.pid
ORDER BY e.date DESC;

-- 6. LEFT JOIN: Patients Without Any Recorded Encounters
SELECT
    p.pid,
    p.pubpid,
    p.fname,
    p.lname,
    COUNT(e.encounter) AS encounter_count
FROM patient_data AS p
LEFT JOIN form_encounter AS e
    ON p.pid = e.pid
GROUP BY p.pid, p.pubpid, p.fname, p.lname
HAVING COUNT(e.encounter) = 0;

-- 7. Referential Integrity: Orphaned Encounters Without a Matching Patient
SELECT
    e.encounter,
    e.pid,
    e.date
FROM form_encounter AS e
LEFT JOIN patient_data AS p
    ON e.pid = p.pid
WHERE p.pid IS NULL;

-- 8. Aggregate Summary: Patient Distribution by Biological Sex
SELECT
    COALESCE(NULLIF(TRIM(sex), ''), 'Unassigned') AS biological_sex,
    COUNT(*) AS patient_total
FROM patient_data
GROUP BY COALESCE(NULLIF(TRIM(sex), ''), 'Unassigned')
ORDER BY patient_total DESC;
