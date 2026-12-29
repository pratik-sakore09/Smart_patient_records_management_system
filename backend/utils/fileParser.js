const fs = require('fs');

function parsePatients(filePath) { // File Handling: Read & Parse patients.dat (Deserialization)
    if (!fs.existsSync(filePath)) {
        return { uhidCounter: 1000, patients: [] };
    }

    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    if (lines.length < 2) return { uhidCounter: 1000, patients: [] };

    let uhidCounter = parseInt(lines[0].trim(), 10) || 1000;
    let numPatients = parseInt(lines[1].trim(), 10) || 0;
    
    let patients = [];
    let i = 2;

    while (i < lines.length) {
        if (!lines[i].trim()) {
            i++;
            continue;
        }
        if (lines[i].trim() === '---') {
            i++;
            continue;
        }

        if (i + 7 >= lines.length) break;

        let patient = {};
        patient.uhid = lines[i++].trim();
        patient.name = lines[i++].trim();
        patient.age = parseInt(lines[i++].trim(), 10);
        patient.gender = lines[i++].trim();
        patient.contact = lines[i++].trim();
        patient.bloodGroup = lines[i++].trim();
        patient.emergencyContact = lines[i++].trim();
        
        let flags = lines[i++].trim().split(' ').map(Number);
        patient.isSmoker = !!flags[0];
        patient.doesExercise = !!flags[1];
        patient.drinksAlcohol = !!flags[2];
        patient.familyHeartHistory = !!flags[3];
        patient.isActive = !!flags[4];

        let numAllergies = parseInt(lines[i++].trim(), 10);
        patient.allergies = [];
        for (let a = 0; a < numAllergies; a++) {
            patient.allergies.push(lines[i++].trim());
        }

        let numMedicines = parseInt(lines[i++].trim(), 10);
        patient.medicines = [];
        for (let m = 0; m < numMedicines; m++) {
            let med = {};
            med.name = lines[i++].trim();
            med.dosage = lines[i++].trim();
            med.frequency = lines[i++].trim();
            med.startDate = lines[i++].trim();
            med.targetVital = lines[i++].trim();
            med.beforeValue = parseFloat(lines[i++].trim());
            med.currentValue = parseFloat(lines[i++].trim());
            patient.medicines.push(med);
        }

        let numVisits = parseInt(lines[i++].trim(), 10);
        patient.visits = [];
        for (let v = 0; v < numVisits; v++) {
            let visit = {};
            visit.visitId = parseInt(lines[i++].trim(), 10);
            visit.visitDate = lines[i++].trim();
            visit.hospitalName = lines[i++].trim();
            visit.doctorName = lines[i++].trim();
            visit.diagnosis = lines[i++].trim();
            visit.notes = lines[i++].trim(); // Notes can be empty, so handle carefully
            
            let vitals = lines[i++].trim().split(' ').map(parseFloat);
            visit.bpSys = vitals[0];
            visit.bpDia = vitals[1];
            visit.sugar = vitals[2];
            visit.hr = vitals[3];
            visit.temp = vitals[4];
            visit.spo2 = vitals[5];
            visit.weight = vitals[6];
            visit.height = vitals[7];
            
            patient.visits.push(visit);
        }

        patients.push(patient);
        
        // Skip '---' separator if it's there
        if (i < lines.length && lines[i].trim() === '---') {
            i++;
        }
    }

    return { uhidCounter, patients };
}

function serializePatients(filePath, data) { // File Handling: Format & Write patients.dat (Serialization)
    let out = [];
    out.push(data.uhidCounter.toString());
    out.push(data.patients.length.toString());

    for (let p of data.patients) {
        out.push(p.uhid);
        out.push(p.name);
        out.push(p.age.toString());
        out.push(p.gender);
        out.push(p.contact);
        out.push(p.bloodGroup);
        out.push(p.emergencyContact);
        out.push(`${p.isSmoker?1:0} ${p.doesExercise?1:0} ${p.drinksAlcohol?1:0} ${p.familyHeartHistory?1:0} ${p.isActive?1:0}`);
        
        out.push(p.allergies.length.toString());
        for (let a of p.allergies) out.push(a);

        out.push(p.medicines.length.toString());
        for (let m of p.medicines) {
            out.push(m.name);
            out.push(m.dosage);
            out.push(m.frequency);
            out.push(m.startDate);
            out.push(m.targetVital);
            out.push(m.beforeValue.toString());
            out.push(m.currentValue.toString());
        }

        out.push(p.visits.length.toString());
        for (let v of p.visits) {
            out.push(v.visitId.toString());
            out.push(v.visitDate);
            out.push(v.hospitalName);
            out.push(v.doctorName);
            out.push(v.diagnosis);
            out.push(v.notes || '');
            out.push(`${v.bpSys} ${v.bpDia} ${v.sugar} ${v.hr} ${v.temp} ${v.spo2} ${v.weight} ${v.height}`);
        }
        out.push('---');
    }

    fs.writeFileSync(filePath, out.join('\r\n') + '\r\n', 'utf8');
}

module.exports = { parsePatients, serializePatients };
