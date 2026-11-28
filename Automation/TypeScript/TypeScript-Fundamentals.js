"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
let tsPatientName = "Arun";
let tsPatientAge = 30;
let tsPatientActive = true;
console.log("Patient Name:", tsPatientName);
console.log("Patient Age:", tsPatientAge);
console.log("Patient Active:", tsPatientActive);
// Type Checking Practice
let testPatientAge = 25;
testPatientAge = 35;
console.log("Updated Patient Age:", testPatientAge);
// Type Error Practice
let invalidPatientAge = 30;
invalidPatientAge = 30;
console.log("Patient Age:", invalidPatientAge);
const interfacePatient = {
    patientId: "PAT1001",
    patientName: "Arun",
    patientAge: 30
};
console.log("Interface Patient ID:", interfacePatient.patientId);
console.log("Interface Patient Name:", interfacePatient.patientName);
console.log("Interface Patient Age:", interfacePatient.patientAge);
// TypeScript Class Practice
class Patient {
    patientId;
    patientName;
    constructor(patientId, patientName) {
        this.patientId = patientId;
        this.patientName = patientName;
    }
    displayPatientDetails() {
        console.log("Class Patient ID:", this.patientId);
        console.log("Class Patient Name:", this.patientName);
    }
}
const classPatient = new Patient("PAT1002", "Kumar");
classPatient.displayPatientDetails();
//# sourceMappingURL=TypeScript-Fundamentals.js.map