const path = require('path');
const { parsePatients, serializePatients } = require('../utils/fileParser');

const dataFilePath = path.join(__dirname, '../../data/patients.dat');

class PatientService { // Class Name: PatientService
    getData() { // File Database Read
        return parsePatients(dataFilePath);
    }

    saveData(data) { // File Database Write
        serializePatients(dataFilePath, data);
    }

    getAllPatients() { // Database Operation: Read All
        const data = this.getData();
        return data.patients;
    }

    getPatientByUhid(uhid) { // Database Operation: Find by UHID
        const data = this.getData();
        return data.patients.find(p => p.uhid === uhid) || null;
    }

    addPatient(patientData) { // Database Operation: Create Patient & UHID
        const data = this.getData();
        const year = new Date().getFullYear();
        data.uhidCounter += 1;
        
        const paddedCounter = data.uhidCounter.toString().padStart(4, '0');
        const uhid = `UHID-${year}-${paddedCounter}`;
        
        const newPatient = {
            uhid,
            name: patientData.name,
            age: parseInt(patientData.age),
            gender: patientData.gender,
            contact: patientData.contact,
            bloodGroup: patientData.bloodGroup,
            emergencyContact: patientData.emergencyContact,
            isSmoker: !!patientData.isSmoker,
            doesExercise: !!patientData.doesExercise,
            drinksAlcohol: !!patientData.drinksAlcohol,
            familyHeartHistory: !!patientData.familyHeartHistory,
            isActive: true,
            allergies: patientData.allergies || [],
            medicines: [],
            visits: []
        };
        
        data.patients.push(newPatient);
        this.saveData(data);
        return newPatient;
    }

    updatePatient(uhid, patientData) { // Database Update Operation
        const data = this.getData();
        const idx = data.patients.findIndex(p => p.uhid === uhid);
        if (idx === -1) return null;

        const p = data.patients[idx];
        if (patientData.name !== undefined) p.name = patientData.name;
        if (patientData.age !== undefined) p.age = parseInt(patientData.age);
        if (patientData.gender !== undefined) p.gender = patientData.gender;
        if (patientData.contact !== undefined) p.contact = patientData.contact;
        if (patientData.bloodGroup !== undefined) p.bloodGroup = patientData.bloodGroup;
        if (patientData.emergencyContact !== undefined) p.emergencyContact = patientData.emergencyContact;
        if (patientData.isSmoker !== undefined) p.isSmoker = !!patientData.isSmoker;
        if (patientData.doesExercise !== undefined) p.doesExercise = !!patientData.doesExercise;
        if (patientData.drinksAlcohol !== undefined) p.drinksAlcohol = !!patientData.drinksAlcohol;
        if (patientData.familyHeartHistory !== undefined) p.familyHeartHistory = !!patientData.familyHeartHistory;
        if (patientData.isActive !== undefined) p.isActive = !!patientData.isActive;
        if (patientData.allergies !== undefined) p.allergies = patientData.allergies;
        
        this.saveData(data);
        return p;
    }

    deletePatient(uhid) { // Database Soft-Delete Operation (isActive = false)
        const data = this.getData();
        const p = data.patients.find(p => p.uhid === uhid);
        if (p) {
            p.isActive = false;
            this.saveData(data);
            return true;
        }
        return false;
    }

    searchPatients(query, type) { // Database Search Operation
        const data = this.getData();
        const q = query.toLowerCase();
        return data.patients.filter(p => {
            if (type === 'uhid') return p.uhid.toLowerCase().includes(q);
            if (type === 'name') return p.name.toLowerCase().includes(q);
            if (type === 'phone') return p.contact.includes(q);
            return false;
        });
    }

    addVisit(uhid, visitData) { // Database Operation: Add Clinical Visit
        const data = this.getData();
        const p = data.patients.find(p => p.uhid === uhid);
        if (!p) return null;

        const visitId = p.visits.length > 0 ? Math.max(...p.visits.map(v => v.visitId)) + 1 : 1;
        const newVisit = {
            visitId,
            visitDate: visitData.visitDate || new Date().toISOString().split('T')[0],
            hospitalName: visitData.hospitalName,
            doctorName: visitData.doctorName,
            diagnosis: visitData.diagnosis,
            notes: visitData.notes || '',
            bpSys: parseFloat(visitData.bpSys),
            bpDia: parseFloat(visitData.bpDia),
            sugar: parseFloat(visitData.sugar),
            hr: parseFloat(visitData.hr),
            temp: parseFloat(visitData.temp),
            spo2: parseFloat(visitData.spo2),
            weight: parseFloat(visitData.weight),
            height: parseFloat(visitData.height)
        };
        p.visits.push(newVisit);
        this.saveData(data);
        return newVisit;
    }

    addMedicine(uhid, medData) { // Database Operation: Add Medicine Prescription
        const data = this.getData();
        const p = data.patients.find(p => p.uhid === uhid);
        if (!p) return null;

        const newMed = {
            name: medData.name,
            dosage: medData.dosage,
            frequency: medData.frequency,
            startDate: medData.startDate || new Date().toISOString().split('T')[0],
            targetVital: medData.targetVital,
            beforeValue: parseFloat(medData.beforeValue || 0),
            currentValue: parseFloat(medData.currentValue || 0)
        };
        p.medicines.push(newMed);
        this.saveData(data);
        return newMed;
    }
}

module.exports = new PatientService(); // Object Creation (Singleton Constructor Call)
