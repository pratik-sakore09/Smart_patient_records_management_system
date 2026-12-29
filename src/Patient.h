#ifndef PATIENT_H // Header Guard
#define PATIENT_H

#include <iostream>
#include <string>
#include <vector>
#include <set>
#include <iomanip>
#include <fstream>
#include "Person.h"
#include "Visit.h"
#include "Medicine.h"

using namespace std;

class Patient : public Person { // Derived Class: Patient (Hierarchical Inheritance from Person)
private: // Private Data Members (Encapsulation)
    string uhid;
    string bloodGroup;
    string emergencyContact;

    set<string> allergies; // STL Set Container

    vector<Visit> visitHistory; // Composition & STL Vector Container
    vector<Medicine> currentMedicines; // Composition

    bool isSmoker;
    bool doesExercise;
    bool drinksAlcohol;
    bool familyHeartHistory;
    bool isActive; // Soft-Delete Flag

public: // Public Member Functions
    Patient(string n = "", int a = 0, char g = 'O', string c = "", string u = "", string bg = "", string ec = "",
            bool smoke = false, bool exe = false, bool alc = false, bool heart = false) // Parameterized Constructor with Default Arguments
        : Person(n, a, g, c), uhid(u), bloodGroup(bg), emergencyContact(ec), // Base Class Constructor Call & Initializer List
          isSmoker(smoke), doesExercise(exe), drinksAlcohol(alc), familyHeartHistory(heart), isActive(true) {}

    string getUhid() const { return uhid; } // Getter (Encapsulation)
    string getBloodGroup() const { return bloodGroup; }
    string getEmergencyContact() const { return emergencyContact; }
    bool getIsSmoker() const { return isSmoker; }
    bool getDoesExercise() const { return doesExercise; }
    bool getDrinksAlcohol() const { return drinksAlcohol; }
    bool getFamilyHeartHistory() const { return familyHeartHistory; }
    bool getIsActive() const { return isActive; }
    vector<Visit> getVisitHistory() const { return visitHistory; }
    vector<Medicine> getCurrentMedicines() const { return currentMedicines; }

    void setUhid(string u) { uhid = u; } // Setter (Encapsulation)
    void setBloodGroup(string bg) { bloodGroup = bg; }
    void setEmergencyContact(string ec) { emergencyContact = ec; }
    void setIsSmoker(bool val) { isSmoker = val; }
    void setDoesExercise(bool val) { doesExercise = val; }
    void setDrinksAlcohol(bool val) { drinksAlcohol = val; }
    void setFamilyHeartHistory(bool val) { familyHeartHistory = val; }
    void setIsActive(bool val) { isActive = val; }

    void addVisit(Visit v) { visitHistory.push_back(v); }
    void addMedicine(Medicine m) { currentMedicines.push_back(m); }
    void addAllergy(string allergy) { allergies.insert(allergy); }
    bool hasAllergy(string allergy) const { return allergies.find(allergy) != allergies.end(); }

    Visit* getLatestVisit() { return visitHistory.empty() ? nullptr : &visitHistory.back(); } // Pointer Return

    pair<float, float> getLatestBP() { // STL Pair Return
        Visit* v = getLatestVisit();
        return v ? make_pair(v->getVitals().bpSystolic, v->getVitals().bpDiastolic) : make_pair(0.0f, 0.0f);
    }

    float getLatestSugar() {
        Visit* v = getLatestVisit();
        return v ? v->getVitals().sugar : 0.0f;
    }

    float getBMI() {
        Visit* v = getLatestVisit();
        return v ? v->getBMI() : 0.0f;
    }

    void display() override { // Function Overriding (Runtime Polymorphism) & Report Generation
        cout << "\n+==============================================================================+\n"
             << "|                          PATIENT HEALTH DASHBOARD                            |\n"
             << "+==============================================================================+\n"
             << "| Name: " << left << setw(30) << name << "UHID: " << setw(32) << uhid << "|\n"
             << "| Age: " << setw(4) << age << " | Gender: " << setw(3) << gender
             << " | Blood Group: " << setw(8) << bloodGroup << " | Contact: " << setw(20) << contact << "|\n"
             << "+------------------------------------------------------------------------------+\n"
             << "| Active Allergies: ";
        if (!allergies.empty()) {
            for (auto it = allergies.begin(); it != allergies.end(); ++it) // STL Iterator
                cout << (it != allergies.begin() ? ", " : "") << *it;
        } else {
            cout << "None";
        }
        cout << "\n+------------------------------------------------------------------------------+\n"
             << "| Current Medicines & Effectiveness:                                           |\n";
        if (currentMedicines.empty()) {
            cout << "| No active medicines prescribed.                                              |\n";
        } else {
            for (const auto& m : currentMedicines) {
                cout << "| - " << left << setw(20) << m.getName() << " [Target: " << setw(10) << m.getTargetVital() << "] "
                     << " Effect: " << setw(7) << fixed << setprecision(1) << m.getEffectiveness() << "%         |\n";
            }
        }
        cout << "+------------------------------------------------------------------------------+\n"
             << "| Recent Visit History:                                                        |\n";
        if (visitHistory.empty()) {
            cout << "| No visits recorded.                                                          |\n";
        } else {
            int count = 0;
            for (auto it = visitHistory.rbegin(); it != visitHistory.rend() && count < 3; ++it, ++count) { // STL Reverse Iterator
                cout << "| " << left << setw(12) << it->getDate() << " | Dr. " << setw(15) << it->getDoctorName()
                     << " | " << setw(41) << it->getDiagnosis() << "|\n";
            }
        }
        cout << "+==============================================================================+\n";
    }

    bool operator==(const Patient& other) const { return uhid == other.uhid; } // Operator Overloading (Compile-time Polymorphism)

    friend ostream& operator<<(ostream& os, const Patient& p) { // Friend Function
        os << p.name << " (UHID: " << p.uhid << ")";
        return os;
    }

    void serialize(ofstream& out) const { // File Handling: Database Serialization (Write)
        out << uhid << "\n" << name << "\n" << age << "\n" << gender << "\n" << contact << "\n"
            << bloodGroup << "\n" << emergencyContact << "\n"
            << isSmoker << " " << doesExercise << " " << drinksAlcohol << " " << familyHeartHistory << " " << isActive << "\n"
            << allergies.size() << "\n";
        for (const string& a : allergies) out << a << "\n";

        out << currentMedicines.size() << "\n";
        for (const auto& m : currentMedicines) {
            out << m.getName() << "\n" << m.getDosage() << "\n" << m.getFrequency() << "\n"
                << m.getStartDate() << "\n" << m.getTargetVital() << "\n"
                << m.getBeforeValue() << "\n" << m.getCurrentValue() << "\n";
        }

        out << visitHistory.size() << "\n";
        for (const auto& v : visitHistory) {
            out << v.getVisitId() << "\n" << v.getDate() << "\n"
                << v.getHospitalName() << "\n" << v.getDoctorName() << "\n"
                << v.getDiagnosis() << "\n" << v.getNotes() << "\n";
            Vitals vit = v.getVitals();
            out << vit.bpSystolic << " " << vit.bpDiastolic << " " << vit.sugar << " "
                << vit.heartRate << " " << vit.temperature << " " << vit.spo2 << " "
                << vit.weight << " " << vit.height << "\n";
        }
    }

    void deserialize(ifstream& in) { // File Handling: Database Deserialization (Read)
        getline(in, uhid);
        getline(in, name);
        string temp;
        getline(in, temp); if (!temp.empty()) age = stoi(temp);
        getline(in, temp); if (!temp.empty()) gender = temp[0];
        getline(in, contact);
        getline(in, bloodGroup);
        getline(in, emergencyContact);
        in >> isSmoker >> doesExercise >> drinksAlcohol >> familyHeartHistory >> isActive;

        int numAllergies = 0;
        in >> numAllergies;
        in.ignore();
        allergies.clear();
        for (int i = 0; i < numAllergies; ++i) {
            string a;
            getline(in, a);
            allergies.insert(a);
        }

        int numMeds = 0;
        in >> numMeds;
        in.ignore();
        currentMedicines.clear();
        for (int i = 0; i < numMeds; ++i) {
            string mName, mDosage, mFreq, mDate, mTarget;
            getline(in, mName); getline(in, mDosage); getline(in, mFreq); getline(in, mDate); getline(in, mTarget);
            float bVal = 0, cVal = 0;
            in >> bVal >> cVal;
            in.ignore();
            Medicine med(mName, mDosage, mFreq, mDate, mTarget, bVal); // Object Creation: Medicine Object (Parameterized Constructor Call)
            med.setCurrentValue(cVal);
            currentMedicines.push_back(med);
        }

        int numVisits = 0;
        in >> numVisits;
        in.ignore();
        visitHistory.clear();
        for (int i = 0; i < numVisits; ++i) {
            int vId = 0;
            string sVid, vDate, vHosp, vDoc, vDiag, vNotes;
            getline(in, sVid); if (!sVid.empty()) vId = stoi(sVid);
            getline(in, vDate); getline(in, vHosp); getline(in, vDoc); getline(in, vDiag); getline(in, vNotes);
            Vitals vit = {0,0,0,0,0,0,0,0};
            in >> vit.bpSystolic >> vit.bpDiastolic >> vit.sugar
               >> vit.heartRate >> vit.temperature >> vit.spo2
               >> vit.weight >> vit.height;
            in.ignore();
            visitHistory.push_back(Visit(vId, vDate, vHosp, vDoc, vDiag, vit, vNotes)); // Object Creation: Visit Object
        }
    }
};

#endif
