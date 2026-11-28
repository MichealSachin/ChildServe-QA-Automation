
let tsPatientName: string = "Arun";
let tsPatientAge: number = 30;
let tsPatientActive: boolean = true;

console.log("Patient Name:", tsPatientName);
console.log("Patient Age:", tsPatientAge);
console.log("Patient Active:", tsPatientActive);

// Type Checking Practice

let testPatientAge: number = 25;

testPatientAge = 35;

console.log("Updated Patient Age:", testPatientAge);

// Type Error Practice

let invalidPatientAge: number = 30;

invalidPatientAge = 30;

console.log("Patient Age:", invalidPatientAge);

// TypeScript Interface Practice

interface PatientInfo {
    patientId: string;
    patientName: string;
    patientAge: number;
}

const interfacePatient: PatientInfo = {
    patientId: "PAT1001",
    patientName: "Arun",
    patientAge: 30
};

console.log("Interface Patient ID:", interfacePatient.patientId);
console.log("Interface Patient Name:", interfacePatient.patientName);
console.log("Interface Patient Age:", interfacePatient.patientAge);

// TypeScript Class Practice

class Patient {
    patientId: string;
    patientName: string;

    constructor(patientId: string, patientName: string) {
        this.patientId = patientId;
        this.patientName = patientName;
    }

    displayPatientDetails(): void {
        console.log("Class Patient ID:", this.patientId);
        console.log("Class Patient Name:", this.patientName);
    }
}

const classPatient = new Patient("PAT1002", "Kumar");

classPatient.displayPatientDetails();