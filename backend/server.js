const express = require('express'); // Express Framework
const cors = require('cors');

const patientsRouter = require('./routes/patients');
const drugsRouter = require('./routes/drugs');
const riskRouter = require('./routes/risk');
const vitalsRouter = require('./routes/vitals');
const authRouter = require('./routes/auth');
const patientService = require('./services/patientService');
const riskService = require('./services/riskService');
const vitalService = require('./services/vitalService');

const app = express(); // Express Application Object
const PORT = 3001;

app.use(cors({ // Middleware: Cross-Origin Resource Sharing
    origin: ['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173']
}));
app.use(express.json()); // Middleware: JSON Body Parser

app.use('/api/patients', patientsRouter); // API Route Mounting
app.use('/api/drugs', drugsRouter);
app.use('/api/risk', riskRouter);
app.use('/api/vitals', vitalsRouter);
app.use('/api/auth', authRouter);

app.get('/api/stats', (req, res) => { // REST API Endpoint (GET): Dashboard Statistics Report
    const patients = patientService.getAllPatients();
    const totalPatients = patients.length;
    const activePatients = patients.filter(p => p.isActive).length;
    const inactivePatients = totalPatients - activePatients;

    let totalRisk = 0;
    let criticalPatientsCount = 0;
    let patientsWithRisk = 0;

    for (let p of patients) {
        if (!p.isActive) continue;
        
        if (p.visits.length > 0) {
            const latestVisit = p.visits[p.visits.length - 1];
            const heightM = latestVisit.height / 100;
            const bmi = heightM > 0 ? latestVisit.weight / (heightM * heightM) : 0;
            
            const validation = vitalService.validate({ // Service Method Call (VitalService)
                bpSystolic: latestVisit.bpSys,
                bpDiastolic: latestVisit.bpDia,
                sugar: latestVisit.sugar,
                heartRate: latestVisit.hr,
                temperature: latestVisit.temp,
                spo2: latestVisit.spo2,
                bmi
            });

            if (validation.criticals.length > 0) {
                criticalPatientsCount++;
            }

            const riskScore = riskService.calculateScore({ // Risk Score Calculation
                age: p.age,
                isDiabetic: latestVisit.sugar > 140,
                bpSystolic: latestVisit.bpSys,
                isSmoker: p.isSmoker,
                bmi,
                familyHeartHistory: p.familyHeartHistory,
                doesExercise: p.doesExercise,
                drinksAlcohol: p.drinksAlcohol,
                hasHighCholesterol: false
            });
            
            totalRisk += riskScore;
            patientsWithRisk++;
        }
    }

    const avgRiskScore = patientsWithRisk > 0 ? Math.round(totalRisk / patientsWithRisk) : 0;

    res.json({
        totalPatients,
        activePatients,
        inactivePatients,
        avgRiskScore,
        criticalPatients: criticalPatientsCount,
        criticalPatientsCount
    });
});

app.use((err, req, res, next) => { // Error Handling Middleware
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => { // HTTP Server Startup
    console.log(`Backend API running at http://localhost:${PORT}`);
    console.log(`Frontend expected at http://localhost:5173`);
});
