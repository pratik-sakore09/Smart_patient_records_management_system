#ifndef VISIT_H // Header Guard
#define VISIT_H

#include <iostream>
#include <string>
#include <vector>
#include <iomanip>
#include "Medicine.h"

using namespace std;

struct Vitals { // Structure: Vitals
    float bpSystolic;
    float bpDiastolic;
    float sugar;
    float heartRate;
    float temperature;
    float spo2;
    float weight;
    float height;
};

class Visit { // Class Name: Visit
private: // Private Data Members (Encapsulation)
    int visitId;
    string date;
    string hospitalName;
    string doctorName;
    string diagnosis;
    string notes;

    Vitals vitals; // Composition: Vitals Object
    vector<Medicine> medicines; // Composition & STL Vector Container

public: // Public Member Functions
    Visit(int id = 0, string d = "", string hn = "", string dn = "", string diag = "",
          Vitals v = {0,0,0,0,0,0,0,0}, string n = "") // Parameterized Constructor with Default Arguments
        : visitId(id), date(d), hospitalName(hn), doctorName(dn), diagnosis(diag), notes(n), vitals(v) {} // Member Initializer List

    int getVisitId() const { return visitId; } // Getter (Encapsulation)
    string getDate() const { return date; }
    string getHospitalName() const { return hospitalName; }
    string getDoctorName() const { return doctorName; }
    string getDiagnosis() const { return diagnosis; }
    Vitals getVitals() const { return vitals; }
    vector<Medicine> getMedicines() const { return medicines; }
    string getNotes() const { return notes; }

    void setVisitId(int id) { visitId = id; } // Setter (Encapsulation)
    void setDate(string d) { date = d; }
    void setHospitalName(string hn) { hospitalName = hn; }
    void setDoctorName(string dn) { doctorName = dn; }
    void setDiagnosis(string diag) { diagnosis = diag; }
    void setVitals(Vitals v) { vitals = v; }
    void setNotes(string n) { notes = n; }
    void addMedicine(Medicine m) { medicines.push_back(m); }

    float getBMI() const { // BMI Calculation
        if (vitals.height <= 0) return 0.0f;
        float h = vitals.height / 100.0f;
        return vitals.weight / (h * h);
    }

    void display() const { // Report Generation: Visit Summary
        cout << string(65, '-') << "\nVisit ID: " << visitId << " | Date: " << date
             << " | Doctor: " << doctorName << " @ " << hospitalName << "\nDiagnosis: " << diagnosis << "\nVitals: "
             << "BP: " << vitals.bpSystolic << "/" << vitals.bpDiastolic << " | Sugar: " << vitals.sugar
             << " | HR: " << vitals.heartRate << " | Temp: " << vitals.temperature << "F | SpO2: " << vitals.spo2 << "%\n"
             << "Weight: " << vitals.weight << "kg | Height: " << vitals.height << "cm | BMI: "
             << fixed << setprecision(1) << getBMI() << endl;
        if (!medicines.empty()) {
            cout << "Medicines Prescribed:\n";
            for (const auto& m : medicines) cout << "  - " << m << endl;
        }
        if (!notes.empty()) cout << "Notes: " << notes << endl;
        cout << string(65, '-') << endl;
    }

    friend ostream& operator<<(ostream& os, const Visit& v) { // Friend Function & Operator Overloading (Compile-time Polymorphism)
        os << "Visit #" << v.visitId << " (" << v.date << "): " << v.diagnosis;
        return os;
    }
};

#endif
