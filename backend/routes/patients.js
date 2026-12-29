const express = require('express');
const router = express.Router(); // Express Router (RESTful CRUD API)
const patientService = require('../services/patientService');
const riskService = require('../services/riskService');
const vitalService = require('../services/vitalService');

// Registered before /:uhid so "search" is not matched as a UHID
router.get('/search', (req, res) => { // REST API Endpoint: Search Patients
    const { q, type } = req.query;
    if (!q || !type) return res.status(400).json({ error: 'Missing query parameters' });
    const results = patientService.searchPatients(q, type);
    res.json(results.map(transformPatient));
});

router.get('/', (req, res) => {
    res.json(patientService.getAllPatients().map(transformPatient));
});

router.get('/:uhid', (req, res) => {
    const patient = patientService.getPatientByUhid(req.params.uhid);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(transformPatient(patient));
});

router.post('/', (req, res) => { // Create Patient Record API
    const body = req.body;

    const ageNum = parseInt(body.age, 10);
    if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        return res.status(400).json({ error: 'Age must be between 0 and 120.' });
    }

    // Map frontend field names to backend field names
    const patientData = {
        name: body.name,
        age: ageNum,
        gender: body.gender === 'Male' ? 'M' : body.gender === 'Female' ? 'F' : 'O',
        contact: body.phone || body.contact,
        bloodGroup: body.bloodGroup,
        emergencyContact: body.emergencyContact,
        isSmoker: body.isSmoker || body.lifestyle?.smoker || false,
        doesExercise: body.doesExercise || body.lifestyle?.exercise || false,
        drinksAlcohol: body.drinksAlcohol || body.lifestyle?.alcohol || false,
        familyHeartHistory: body.familyHeartHistory || body.lifestyle?.familyHeartHistory || false,
        allergies: body.allergies || []
    };

    const newPatient = patientService.addPatient(patientData);

    // If initial vitals provided, add as first visit
    const v = body.initialVitals;
    if (v && (v.bpSystolic || v.weight)) {
        patientService.addVisit(newPatient.uhid, {
            hospitalName: 'Registration',
            doctorName: 'Admin',
            diagnosis: 'Initial Assessment',
            notes: '',
            bpSys: parseFloat(v.bpSystolic) || 0,
            bpDia: parseFloat(v.bpDiastolic) || 0,
            sugar: parseFloat(v.bloodSugar) || 0,
            hr: parseFloat(v.heartRate) || 0,
            temp: parseFloat(v.temperature) || 0,
            spo2: parseFloat(v.spo2) || 0,
            weight: parseFloat(v.weight) || 0,
            height: parseFloat(v.height) || 0,
        });
    }

    res.status(201).json(transformPatient(patientService.getPatientByUhid(newPatient.uhid)));
});

router.put('/:uhid', (req, res) => { // Update Patient Record API
    const updated = patientService.updatePatient(req.params.uhid, req.body);
    if (!updated) return res.status(404).json({ error: 'Patient not found' });
    res.json(transformPatient(updated));
});

router.delete('/:uhid', (req, res) => { // Soft-Delete Patient API (isActive = false)
    const success = patientService.deletePatient(req.params.uhid);
    if (!success) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient deleted successfully' });
});

router.post('/:uhid/visits', (req, res) => { // Add Clinical Visit API
    const body = req.body;
    const visitData = {
        hospitalName: body.hospital || body.hospitalName,
        doctorName: body.doctor || body.doctorName,
        diagnosis: body.diagnosis,
        notes: body.notes || '',
        bpSys: parseFloat(body.vitals?.bpSystolic || body.bpSys) || 0,
        bpDia: parseFloat(body.vitals?.bpDiastolic || body.bpDia) || 0,
        sugar: parseFloat(body.vitals?.bloodSugar || body.sugar) || 0,
        hr: parseFloat(body.vitals?.heartRate || body.hr) || 0,
        temp: parseFloat(body.vitals?.temperature || body.temp) || 0,
        spo2: parseFloat(body.vitals?.spo2 || body.spo2) || 0,
        weight: parseFloat(body.vitals?.weight || body.weight) || 0,
        height: parseFloat(body.vitals?.height || body.height) || 0,
    };
    const visit = patientService.addVisit(req.params.uhid, visitData);
    if (!visit) return res.status(404).json({ error: 'Patient not found' });
    res.status(201).json(visit);
});

router.get('/:uhid/visits', (req, res) => {
    const patient = patientService.getPatientByUhid(req.params.uhid);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient.visits);
});

router.post('/:uhid/medicines', (req, res) => { // Prescribe Medicine API
    const body = req.body;
    const medData = {
        name: body.medicineName || body.name,
        dosage: body.dosage,
        frequency: body.frequency,
        targetVital: body.targetVital || '',
        beforeValue: parseFloat(body.currentValue || body.beforeValue) || 0,
        currentValue: parseFloat(body.currentValue || 0)
    };
    const med = patientService.addMedicine(req.params.uhid, medData);
    if (!med) return res.status(404).json({ error: 'Patient not found' });
    res.status(201).json(med);
});

router.get('/:uhid/medicines', (req, res) => {
    const patient = patientService.getPatientByUhid(req.params.uhid);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient.medicines);
});

router.get('/:uhid/dashboard', (req, res) => { // Report Generation: Patient Health Dashboard API
    const patient = patientService.getPatientByUhid(req.params.uhid);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });

    const latestVisit = patient.visits.length > 0 ? patient.visits[patient.visits.length - 1] : null;
    let latestVitals = null;
    let riskProfile = null;

    if (latestVisit) {
        const heightM = latestVisit.height / 100;
        const bmi = heightM > 0 ? latestVisit.weight / (heightM * heightM) : 0;

        // Build vital status objects
        const getVitalStatus = (name, value) => {
            const status = vitalService.getStatus(name, value);
            return { value: parseFloat(value.toFixed(1)), status };
        };

        latestVitals = {
            bpSystolic: getVitalStatus('bp_systolic', latestVisit.bpSys),
            bpDiastolic: getVitalStatus('bp_diastolic', latestVisit.bpDia),
            bloodSugar: getVitalStatus('sugar', latestVisit.sugar),
            heartRate: getVitalStatus('heart_rate', latestVisit.hr),
            temperature: getVitalStatus('temperature', latestVisit.temp),
            spo2: getVitalStatus('spo2', latestVisit.spo2),
            bmi: getVitalStatus('bmi', bmi),
            weight: { value: latestVisit.weight, status: 'NORMAL' },
            height: { value: latestVisit.height, status: 'NORMAL' }
        };

        const isDiabetic = latestVisit.sugar > 140;
        const riskScore = riskService.calculateScore({
            age: patient.age,
            isDiabetic,
            bpSystolic: latestVisit.bpSys,
            isSmoker: patient.isSmoker,
            bmi,
            familyHeartHistory: patient.familyHeartHistory,
            doesExercise: patient.doesExercise,
            drinksAlcohol: patient.drinksAlcohol,
            hasHighCholesterol: false
        });

        const factors = riskService.getBreakdown({
            age: patient.age, isDiabetic,
            bpSystolic: latestVisit.bpSys, isSmoker: patient.isSmoker,
            bmi, familyHeartHistory: patient.familyHeartHistory,
            doesExercise: patient.doesExercise, drinksAlcohol: patient.drinksAlcohol,
            hasHighCholesterol: false
        });

        riskProfile = { score: riskScore, factors };
    }

    // Medicines with effectiveness
    const activeMedicines = patient.medicines.map(m => {
        let effectiveness = 0;
        if (m.beforeValue > 0) {
            effectiveness = parseFloat((((m.beforeValue - m.currentValue) / m.beforeValue) * 100).toFixed(1));
        }
        return {
            medicineName: m.name,
            dosage: m.dosage,
            frequency: m.frequency,
            targetVital: m.targetVital,
            beforeValue: m.beforeValue,
            currentValue: m.currentValue,
            startDate: m.startDate,
            effectiveness
        };
    });

    // Visit history for display
    const visitHistory = patient.visits.map(v => ({
        id: v.visitId,
        date: v.visitDate,
        hospital: v.hospitalName,
        doctor: v.doctorName,
        diagnosis: v.diagnosis,
        notes: v.notes,
        vitals: {
            bp: `${v.bpSys}/${v.bpDia}`,
            sugar: v.sugar,
            hr: v.hr,
            spo2: v.spo2,
            temp: v.temp,
            weight: v.weight,
            height: v.height
        }
    })).reverse();

    res.json({
        patient: transformPatient(patient),
        riskProfile,
        latestVitals,
        visitHistory,
        activeMedicines
    });
});

function transformPatient(p) { // Helper Function: Frontend DTO Transformation
    return {
        uhid: p.uhid,
        name: p.name,
        age: p.age,
        gender: p.gender === 'M' ? 'Male' : p.gender === 'F' ? 'Female' : 'Other',
        phone: p.contact,
        contact: p.contact,
        bloodGroup: p.bloodGroup,
        emergencyContact: p.emergencyContact,
        status: p.isActive ? 'Active' : 'Inactive',
        isActive: p.isActive,
        allergies: p.allergies,
        lifestyle: {
            smoker: p.isSmoker,
            exercise: p.doesExercise,
            alcohol: p.drinksAlcohol,
            familyHeartHistory: p.familyHeartHistory
        },
        isSmoker: p.isSmoker,
        doesExercise: p.doesExercise,
        drinksAlcohol: p.drinksAlcohol,
        familyHeartHistory: p.familyHeartHistory,
        visits: p.visits,
        medicines: p.medicines
    };
}

module.exports = router;
