/*
 * Project: ChildServe QA Automation
 * Purpose: JavaScript fundamentals practice
 */

console.log("JavaScript Fundamentals");

const projectName = "ChildServe-QA-Automation";
const role = "QA Automation Engineer";

console.log("Project:", projectName);
console.log("Role:", role);

// JavaScript Variables - QA Practice

const patientId = "PAT1001";
const patientName = "Arun";
let appointmentStatus = "Scheduled";

console.log("Patient ID:", patientId);
console.log("Patient Name:", patientName);
console.log("Appointment Status:", appointmentStatus);

appointmentStatus = "Confirmed";

console.log("Updated Appointment Status:", appointmentStatus);

// JavaScript Data Types - QA Practice

const dataTypePatientName = "Kumar";
const dataTypePatientAge = 30;
const isPatientActive = true;
let testResult;

const patientIds = ["PAT1001", "PAT1002", "PAT1003"];

const patient = {
    patientId: "PAT1001",
    patientName: "Kumar",
    age: 30
};

console.log("Patient Name:", dataTypePatientName);
console.log("Patient Age:", dataTypePatientAge);
console.log("Active:", isPatientActive);
console.log("Test Result:", testResult);
console.log("First Patient ID:", patientIds[0]);
console.log("Patient Object Name:", patient.patientName);

// JavaScript Operators - QA Practice

const patientAgeForCheck = 30;
const minimumAge = 18;
const isPatientActiveForCheck = true;

console.log("Age is valid:", patientAgeForCheck >= minimumAge);

console.log(
    "Patient can proceed:",
    patientAgeForCheck >= minimumAge && isPatientActiveForCheck
);

console.log("Age is below minimum:", patientAgeForCheck < minimumAge);

console.log("Patient is inactive:", !isPatientActiveForCheck);

// Conditional Statements - QA Practice

const patientSearchStatus = "Not Found";

if (patientSearchStatus === "Found") {
    console.log("Test Passed: Patient details displayed");
} else if (patientSearchStatus === "Not Found") {
    console.log("Test Passed: No patient details displayed");
} else {
    console.log("Test Failed: Unexpected search result");
}

// const patientIds = ["PAT1001", "PAT1002", "PAT1003"];

for (let i = 0; i < patientIds.length; i++) {
    console.log("Searching Patient:", patientIds[i]);
}

// JavaScript Functions - QA Practice

function verifyPatientSearch(patientId) {
    console.log("Searching Patient:", patientId);
    return patientId === "PAT1001";
}

const searchResult = verifyPatientSearch("PAT1001");

if (searchResult) {
    console.log("Test Passed: Correct patient found");
} else {
    console.log("Test Failed: Patient not found");
}

// QA Test Data - Multiple Patients

const patientTestData = [
    {
        patientId: "PAT1001",
        patientName: "Arun",
        age: 30
    },
    {
        patientId: "PAT1002",
        patientName: "Kumar",
        age: 45
    },
    {
        patientId: "PAT1003",
        patientName: "Priya",
        age: 16
    }
];

console.log(patientTestData[0].patientName);
console.log(patientTestData[1].patientId);

for (let i = 0; i < patientTestData.length; i++) {
    console.log("Patient ID:", patientTestData[i].patientId);
    console.log("Patient Name:", patientTestData[i].patientName);
    console.log("Age:", patientTestData[i].age);
}

function validatePatientAge(age) {
    return age >= 18;
}

for (let i = 0; i < patientTestData.length; i++) {
    const isValid = validatePatientAge(patientTestData[i].age);

    if (isValid) {
        console.log(patientTestData[i].patientId, "Age Valid");
    } else {
        console.log(patientTestData[i].patientId, "Age Invalid");
    }
}

// JavaScript Async/Await - QA Practice

function getPatientSearchPromise(patientId) {
    return Promise.resolve(patientId === "PAT1001");
}

async function verifyPatientSearchAsync() {
    const asyncSearchResult =
        await getPatientSearchPromise("PAT1001");

    if (asyncSearchResult) {
        console.log("Async Test Passed: Patient Found");
    } else {
        console.log("Async Test Failed: Patient Not Found");
    }
}

verifyPatientSearchAsync();

// JavaScript Exception Handling - QA Practice

function executePatientSearchTest() {
    try {
        console.log("Starting Patient Search Test");

        throw new Error("Patient ID is invalid");

    } catch (error) {
        console.log("Test Failed:", error.message);

    } finally {
        console.log("Patient Search Test Completed");
    }
}

executePatientSearchTest();

// Object Destructuring

const patientDetailsForDestructuring = {
    patientId: "PAT1001",
    patientName: "Arun",
    patientAge: 30
};

const {
    patientId: destructuredPatientId,
    patientName: destructuredPatientName,
    patientAge: destructuredPatientAge
} = patientDetailsForDestructuring;

console.log("Destructured Patient ID:", destructuredPatientId);
console.log("Destructured Patient Name:", destructuredPatientName);
console.log("Destructured Patient Age:", destructuredPatientAge);

