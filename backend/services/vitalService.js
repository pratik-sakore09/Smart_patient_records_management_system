class VitalService { // Class Name: VitalService
    constructor() { // Default Constructor
        this.ranges = {
            bp_systolic: { min: 90, max: 120 },
            bp_diastolic: { min: 60, max: 80 },
            sugar: { min: 70, max: 110 },
            heart_rate: { min: 60, max: 100 },
            temperature: { min: 97, max: 99 },
            spo2: { min: 95, max: 100 },
            bmi: { min: 18.5, max: 24.9 }
        };
    }

    getStatus(vitalName, value) { // Vital Status Classification
        const range = this.ranges[vitalName];
        if (!range) return 'UNKNOWN';

        if (value >= range.min && value <= range.max) return 'NORMAL';

        // Critical checks
        if (vitalName === 'bp_systolic' && (value > 160 || value < 70)) return 'CRITICAL';
        if (vitalName === 'bp_diastolic' && (value > 100 || value < 40)) return 'CRITICAL';
        if (vitalName === 'sugar' && (value > 300 || value < 50)) return 'CRITICAL';
        if (vitalName === 'heart_rate' && (value > 130 || value < 40)) return 'CRITICAL';
        if (vitalName === 'spo2' && value < 90) return 'CRITICAL';
        if (vitalName === 'temperature' && (value > 103 || value < 95)) return 'CRITICAL';

        if (value > range.max) return 'HIGH';
        return 'LOW';
    }

    validate(vitals) { // Report Generation: Vitals Validation
        const { bpSystolic, bpDiastolic, sugar, heartRate, temperature, spo2, bmi } = vitals;
        const warnings = [];
        const criticals = [];

        const checks = [
            { name: 'bp_systolic', value: bpSystolic, label: 'Blood pressure (systolic)' },
            { name: 'bp_diastolic', value: bpDiastolic, label: 'Blood pressure (diastolic)' },
            { name: 'sugar', value: sugar, label: 'Blood sugar' },
            { name: 'heart_rate', value: heartRate, label: 'Heart rate' },
            { name: 'temperature', value: temperature, label: 'Temperature' },
            { name: 'spo2', value: spo2, label: 'SpO2' },
            { name: 'bmi', value: bmi, label: 'BMI' }
        ];

        const results = [];
        for (const check of checks) {
            if (check.value === undefined || check.value === null || isNaN(check.value)) continue;
            const status = this.getStatus(check.name, check.value);
            results.push({ name: check.name, status, label: check.label });
            if (status === 'CRITICAL') criticals.push(`${check.label} is critical`);
            else if (status === 'HIGH' || status === 'LOW') warnings.push(`${check.label} is ${status.toLowerCase()}`);
        }

        return { warnings, criticals, results, isValid: criticals.length === 0 };
    }
}

module.exports = new VitalService(); // Object Creation (Singleton Constructor Call)
