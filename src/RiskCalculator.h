#ifndef RISK_CALCULATOR_H // Header Guard
#define RISK_CALCULATOR_H

#include <iostream>
#include <string>
#include <vector>
#include <iomanip>

using namespace std;

class RiskCalculator { // Class Name: RiskCalculator (Static Utility Class)
public: // Public Member Functions
    struct RiskFactor { // Nested Structure
        string description;
        int points;
    };

    static int calculate(int age, bool isDiabetic, float bpSystolic, bool isSmoker, float bmi,
                          bool familyHeartHistory, bool doesExercise, bool drinksAlcohol, bool hasHighCholesterol) { // Static Member Function: Risk Score Calculation
        int score = 0;
        if (age > 65) score += 30; else if (age > 50) score += 20;
        if (isDiabetic) score += 15;
        if (hasHighCholesterol) score += 10;
        if (bpSystolic > 160) score += 25; else if (bpSystolic > 140) score += 15;
        if (isSmoker) score += 10;
        if (bmi > 32) score += 10; else if (bmi > 28) score += 5;
        if (familyHeartHistory) score += 10;
        if (doesExercise) score -= 10;
        if (!drinksAlcohol) score -= 5;
        return max(0, min(100, score));
    }

    static vector<RiskFactor> getBreakdown(int age, bool isDiabetic, float bpSystolic, bool isSmoker, float bmi,
                                           bool familyHeartHistory, bool doesExercise, bool drinksAlcohol, bool hasHighCholesterol) { // Risk Factor Breakdown
        vector<RiskFactor> factors;
        if (age > 65) factors.push_back({"Age > 65", 30}); else if (age > 50) factors.push_back({"Age > 50", 20});
        if (isDiabetic) factors.push_back({"Diabetic", 15});
        if (hasHighCholesterol) factors.push_back({"High Cholesterol", 10});
        if (bpSystolic > 160) factors.push_back({"BP > 160 (Critical)", 25}); else if (bpSystolic > 140) factors.push_back({"BP > 140 (High)", 15});
        if (isSmoker) factors.push_back({"Smoker", 10});
        if (bmi > 32) factors.push_back({"BMI > 32 (Obese)", 10}); else if (bmi > 28) factors.push_back({"BMI > 28 (Overweight)", 5});
        if (familyHeartHistory) factors.push_back({"Family heart history", 10});
        if (doesExercise) factors.push_back({"Regular exercise", -10});
        if (!drinksAlcohol) factors.push_back({"Non-alcoholic", -5});
        return factors;
    }

    static string getCategory(int score) {
        if (score <= 20) return "LOW RISK";
        if (score <= 40) return "MODERATE";
        if (score <= 60) return "MODERATE-HIGH";
        if (score <= 80) return "HIGH RISK";
        return "CRITICAL";
    }

    static string getIndicator(int score) {
        if (score <= 20) return "[  OK  ]";
        if (score <= 40) return "[  !   ]";
        if (score <= 60) return "[  !!  ]";
        if (score <= 80) return "[ !!!  ]";
        return "[ !!!! ]";
    }

    static string getPrimaryRisk(bool isDiabetic, float bpSystolic, bool isSmoker, bool hasHighCholesterol, bool familyHeartHistory) {
        if ((bpSystolic > 140 || familyHeartHistory) && (isSmoker || hasHighCholesterol)) return "Cardiovascular Disease";
        if (isDiabetic && bpSystolic > 140) return "Diabetic Complications + Heart";
        if (isDiabetic) return "Diabetic Complications";
        if (bpSystolic > 140) return "Hypertensive Disease";
        if (isSmoker) return "Respiratory / Lung Disease";
        return "General Health";
    }

    static void displayRiskReport(int age, bool isDiabetic, float bpSystolic, bool isSmoker, float bmi,
                                  bool familyHeartHistory, bool doesExercise, bool drinksAlcohol, bool hasHighCholesterol) { // Report Generation: Risk Assessment Table
        int score = calculate(age, isDiabetic, bpSystolic, isSmoker, bmi, familyHeartHistory, doesExercise, drinksAlcohol, hasHighCholesterol);
        int filled = score / 5;
        string bar = "[" + string(filled, '=') + string(20 - filled, '.') + "]";

        cout << "\n+--------------------------------------------------------------+\n"
             << "|                    RISK ASSESSMENT REPORT                    |\n"
             << "+--------------------------------------------------------------+\n"
             << "| Factor                                     | Points | Type  |\n"
             << "+--------------------------------------------+--------+-------+\n";

        for (const auto& f : getBreakdown(age, isDiabetic, bpSystolic, isSmoker, bmi, familyHeartHistory, doesExercise, drinksAlcohol, hasHighCholesterol)) {
            string sign = (f.points > 0) ? "+" : "";
            cout << "| " << left << setw(42) << f.description << " | " << right << setw(5) << (sign + to_string(f.points))
                 << "  | " << left << setw(5) << (f.points > 0 ? " RISK" : " SAFE") << " |\n";
        }

        cout << "+--------------------------------------------+--------+-------+\n"
             << "| RISK SCORE: " << left << setw(48) << (to_string(score) + "/100  " + bar + "  " + getIndicator(score)) << " |\n"
             << "| Category:   " << left << setw(48) << getCategory(score) << " |\n"
             << "| Top Risk:   " << left << setw(48) << getPrimaryRisk(isDiabetic, bpSystolic, isSmoker, hasHighCholesterol, familyHeartHistory) << " |\n"
             << "+--------------------------------------------------------------+\n";
    }
};

#endif
