#ifndef VITAL_VALIDATOR_H // Header Guard
#define VITAL_VALIDATOR_H

#include <iostream>
#include <string>
#include <map>
#include <iomanip>

using namespace std;

class VitalValidator { // Class Name: VitalValidator
private: // Private Data Members (Encapsulation)
    map<string, pair<float, float>> normalRanges; // STL Map with Pair

public: // Public Member Functions
    VitalValidator() { // Default Constructor
        normalRanges["bp_systolic"]   = {90, 120};
        normalRanges["bp_diastolic"]  = {60, 80};
        normalRanges["sugar"]         = {70, 110};
        normalRanges["heart_rate"]    = {60, 100};
        normalRanges["temperature"]   = {97, 99};
        normalRanges["spo2"]          = {95, 100};
        normalRanges["bmi"]           = {18.5, 24.9};
        normalRanges["cholesterol"]   = {0, 200};
    }

    string getStatus(string vitalName, float value) { // Vital Status Classification
        if (normalRanges.find(vitalName) == normalRanges.end()) return "UNKNOWN";
        float minVal = normalRanges[vitalName].first;
        float maxVal = normalRanges[vitalName].second;
        if (value >= minVal && value <= maxVal) return "NORMAL";

        if (vitalName == "bp_systolic"  && (value > 160 || value < 70))  return "CRITICAL";
        if (vitalName == "bp_diastolic" && (value > 100 || value < 40))  return "CRITICAL";
        if (vitalName == "sugar"        && (value > 300 || value < 50))  return "CRITICAL";
        if (vitalName == "heart_rate"   && (value > 130 || value < 40))  return "CRITICAL";
        if (vitalName == "spo2"         && value < 90)                   return "CRITICAL";
        if (vitalName == "temperature"  && (value > 103 || value < 95))  return "CRITICAL";

        return (value > maxVal) ? "HIGH" : "LOW";
    }

    string getIndicator(string status) {
        if (status == "NORMAL")   return "[  OK  ]";
        if (status == "HIGH")     return "[ HIGH ]";
        if (status == "LOW")      return "[ LOW  ]";
        if (status == "CRITICAL") return "[ !!!  ]";
        return "[  ?   ]";
    }

    string getRangeStr(string vitalName) {
        if (normalRanges.find(vitalName) == normalRanges.end()) return "N/A";
        return to_string((int)normalRanges[vitalName].first) + "-" + to_string((int)normalRanges[vitalName].second);
    }

    void validateAllVitals(float bpSys, float bpDia, float sugar, float hr, float temp, float spo2, float bmi) { // Report Generation: Vitals Validation Table
        cout << "\n+------------------------------------------------------------------+" << endl;
        cout << "|                      VITALS VALIDATION REPORT                    |" << endl;
        cout << "+-----------------+---------+--------------+----------+------------+" << endl;
        cout << "| Vital           | Value   | Normal Range | Status   | Alert      |" << endl;
        cout << "+-----------------+---------+--------------+----------+------------+" << endl;

        auto printRow = [&](string key, float val, string label) { // Lambda Expression (C++11)
            string st = getStatus(key, val);
            cout << "| " << left << setw(15) << label << " | " << setw(7) << fixed << setprecision(1) << val
                 << " | " << setw(12) << getRangeStr(key) << " | " << setw(8) << st
                 << " | " << setw(10) << getIndicator(st) << " |" << endl;
        };

        printRow("bp_systolic", bpSys, "BP Systolic");
        printRow("bp_diastolic", bpDia, "BP Diastolic");
        printRow("sugar", sugar, "Blood Sugar");
        printRow("heart_rate", hr, "Heart Rate");
        printRow("temperature", temp, "Temperature");
        printRow("spo2", spo2, "SpO2 %");
        printRow("bmi", bmi, "BMI");
        cout << "+-----------------+---------+--------------+----------+------------+" << endl;

        int critical = countCritical(bpSys, bpDia, sugar, hr, temp, spo2, bmi);
        int abnormal = countAbnormal(bpSys, bpDia, sugar, hr, temp, spo2, bmi);

        if (critical > 0)
            cout << "| [!!!] " << critical << " CRITICAL value(s) detected! Patient flagged HIGH PRIORITY |" << endl;
        else if (abnormal > 0)
            cout << "| [!] " << abnormal << " abnormal value(s) found. Monitor closely.               |" << endl;
        else
            cout << "| [OK] All vitals within normal clinical range.                    |" << endl;
        cout << "+------------------------------------------------------------------+" << endl;
    }

    int countCritical(float bpSys, float bpDia, float sugar, float hr, float temp, float spo2, float bmi) {
        int c = 0;
        if (getStatus("bp_systolic", bpSys) == "CRITICAL") c++;
        if (getStatus("bp_diastolic", bpDia) == "CRITICAL") c++;
        if (getStatus("sugar", sugar) == "CRITICAL") c++;
        if (getStatus("heart_rate", hr) == "CRITICAL") c++;
        if (getStatus("temperature", temp) == "CRITICAL") c++;
        if (getStatus("spo2", spo2) == "CRITICAL") c++;
        if (getStatus("bmi", bmi) == "CRITICAL") c++;
        return c;
    }

    int countAbnormal(float bpSys, float bpDia, float sugar, float hr, float temp, float spo2, float bmi) {
        int a = 0;
        if (getStatus("bp_systolic", bpSys) != "NORMAL") a++;
        if (getStatus("bp_diastolic", bpDia) != "NORMAL") a++;
        if (getStatus("sugar", sugar) != "NORMAL") a++;
        if (getStatus("heart_rate", hr) != "NORMAL") a++;
        if (getStatus("temperature", temp) != "NORMAL") a++;
        if (getStatus("spo2", spo2) != "NORMAL") a++;
        if (getStatus("bmi", bmi) != "NORMAL") a++;
        return a;
    }
};

#endif
