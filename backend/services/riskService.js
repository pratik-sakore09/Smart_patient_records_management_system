class RiskService { // Class Name: RiskService
    calculateScore(data) { // Risk Score Calculation
        let score = 0;
        const {
            age, isDiabetic, bpSystolic, isSmoker, bmi,
            familyHeartHistory, doesExercise, drinksAlcohol, hasHighCholesterol
        } = data;

        if (age > 65) score += 30;
        else if (age > 50) score += 20;

        if (isDiabetic) score += 15;
        if (hasHighCholesterol) score += 10;

        if (bpSystolic > 160) score += 25;
        else if (bpSystolic > 140) score += 15;

        if (isSmoker) score += 10;

        if (bmi > 32) score += 10;
        else if (bmi > 28) score += 5;

        if (familyHeartHistory) score += 10;
        if (doesExercise) score -= 10;
        if (!drinksAlcohol) score -= 5;

        if (score < 0) score = 0;
        if (score > 100) score = 100;

        return score;
    }

    getBreakdown(data) { // Report Generation: Risk Factor Breakdown
        const {
            age, isDiabetic, bpSystolic, isSmoker, bmi,
            familyHeartHistory, doesExercise, drinksAlcohol, hasHighCholesterol
        } = data;

        const factors = [];

        if (age > 65) factors.push({ factor: 'Age > 65', points: 30 });
        else if (age > 50) factors.push({ factor: 'Age > 50', points: 20 });

        if (isDiabetic) factors.push({ factor: 'Diabetic', points: 15 });
        if (hasHighCholesterol) factors.push({ factor: 'High Cholesterol', points: 10 });

        if (bpSystolic > 160) factors.push({ factor: 'BP > 160 (Critical)', points: 25 });
        else if (bpSystolic > 140) factors.push({ factor: 'BP > 140 (High)', points: 15 });

        if (isSmoker) factors.push({ factor: 'Smoker', points: 10 });

        if (bmi > 32) factors.push({ factor: 'BMI > 32 (Obese)', points: 10 });
        else if (bmi > 28) factors.push({ factor: 'BMI > 28 (Overweight)', points: 5 });

        if (familyHeartHistory) factors.push({ factor: 'Family heart history', points: 10 });
        if (doesExercise) factors.push({ factor: 'Regular exercise', points: -10 });
        if (!drinksAlcohol) factors.push({ factor: 'Non-alcoholic', points: -5 });

        return factors;
    }
}

module.exports = new RiskService(); // Object Creation (Singleton Constructor Call)
