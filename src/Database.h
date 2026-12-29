#ifndef DATABASE_H // Header Guard
#define DATABASE_H

#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <set>
#include <fstream>
#include <sstream>
#include <iomanip>
#include <ctime>
#include <algorithm>
#include <cctype>

#include "Person.h"
#include "Patient.h"
#include "DrugDatabase.h"
#include "AllergyMapper.h"
#include "RiskCalculator.h"
#include "VitalValidator.h"

using namespace std;

class Database { // Class Name: Database (Controller Class)
private: // Private Data Members (Encapsulation)
    map<string, Patient> patients; // STL Map Container (In-Memory Database)
    DrugDatabase drugDB; // Composition: DrugDatabase Object
    AllergyMapper allergyMapper; // Composition: AllergyMapper Object
    VitalValidator vitalValidator; // Composition: VitalValidator Object
    int uhidCounter;
    string dataDir;

    void printLine(int len = 65, char ch = '-') { cout << string(len, ch) << endl; } // Private Helper Function
    void printHeader(const string& t) { cout << endl; printLine(65, '='); cout << "  " << t << endl; printLine(65, '='); }

    string currentTimestamp() {
        time_t now = time(0); tm* l = localtime(&now);
        stringstream ss;
        ss << 1900 + l->tm_year << "-" << setfill('0') << setw(2) << 1 + l->tm_mon << "-"
           << setfill('0') << setw(2) << l->tm_mday << " " << setw(2) << l->tm_hour << ":"
           << setw(2) << l->tm_min << ":" << setw(2) << l->tm_sec;
        return ss.str();
    }
    string currentDate() { return currentTimestamp().substr(0, 10); }

public: // Public Member Functions
    Database(string dir) : dataDir(dir), uhidCounter(1000) { // Parameterized Constructor (RAII Load)
        cout << "  Loading databases..." << endl;
        drugDB.loadFromFile(dataDir + "drug_interactions.txt");
        allergyMapper.loadFromFile(dataDir + "drug_families.txt");
        loadFromFile();
        cout << "    [OK] Loaded " << patients.size() << " patient record(s)." << endl;
    }

    ~Database() { saveToFile(); } // Destructor (RAII Auto-Save)

    string generateUHID() { // Unique Health ID Generator
        time_t now = time(0); tm* l = localtime(&now);
        stringstream ss;
        ss << "UHID-" << (1900 + l->tm_year) << "-" << setfill('0') << setw(4) << (++uhidCounter);
        return ss.str();
    }

    bool getBoolInput(string prompt) {
        string in;
        while (true) {
            cout << "  " << prompt << " (Y/N): ";
            getline(cin, in);
            if (in == "Y" || in == "y") return true;
            if (in == "N" || in == "n") return false;
            cout << "  [!] Please enter Y or N." << endl;
        }
    }

    string getValidatedInput(string prompt, string type) {
        string in;
        while (true) {
            cout << "  " << prompt;
            getline(cin, in);
            if (type == "age") {
                try { // Exception Handling
                    int age = stoi(in);
                    if (age >= 0 && age <= 120) return in;
                    cout << "  [!] Age must be between 0 and 120." << endl;
                } catch (...) { cout << "  [!] Invalid number." << endl; }
            } else if (type == "phone") {
                bool valid = (in.length() == 10 && all_of(in.begin(), in.end(), ::isdigit));
                if (valid) return in;
                cout << "  [!] Phone must be exactly 10 digits." << endl;
            } else if (type == "bloodgroup") {
                vector<string> bgs = {"A+","A-","B+","B-","AB+","AB-","O+","O-"};
                if (find(bgs.begin(), bgs.end(), in) != bgs.end()) return in;
                cout << "  [!] Valid: A+, A-, B+, B-, AB+, AB-, O+, O-" << endl;
            } else if (type == "gender") {
                if (in == "M" || in == "F" || in == "O" || in == "m" || in == "f" || in == "o")
                    return string(1, toupper(in[0]));
                cout << "  [!] Enter M, F, or O." << endl;
            } else if (type == "float") {
                try { stof(in); return in; } catch (...) { cout << "  [!] Enter a valid number." << endl; }
            } else {
                if (!in.empty()) return in;
                cout << "  [!] Input cannot be empty." << endl;
            }
        }
    }

    float getFloatInput(string prompt) { return stof(getValidatedInput(prompt, "float")); }

    vector<string> getCurrentMedNames(Patient& p) { // Pass-by-Reference
        vector<string> names;
        for (const auto& m : p.getCurrentMedicines()) names.push_back(m.getName());
        return names;
    }

    static string trim(const string& str) { // Static Helper Function
        size_t f = str.find_first_not_of(" \t\r\n");
        if (f == string::npos) return "";
        size_t l = str.find_last_not_of(" \t\r\n");
        return str.substr(f, l - f + 1);
    }

    static string toUpper(string str) {
        transform(str.begin(), str.end(), str.begin(), ::toupper);
        return str;
    }

    Patient* findPatient(string uhid) { // Database Search (Pointer Return)
        string clean = toUpper(trim(uhid));
        for (auto& pair : patients) {
            if (toUpper(trim(pair.first)) == clean || toUpper(trim(pair.second.getUhid())) == clean)
                return &pair.second;
        }
        return nullptr;
    }

    void addPatient() { // Database Operation: Create Patient
        printHeader("ADD NEW PATIENT");
        string name = getValidatedInput("Enter Patient Name: ", "string");
        int age = stoi(getValidatedInput("Enter Age (0-120): ", "age"));
        char gender = getValidatedInput("Enter Gender (M/F/O): ", "gender")[0];
        string phone = getValidatedInput("Enter Phone (10 digits): ", "phone");
        string bg = getValidatedInput("Enter Blood Group (e.g. O+): ", "bloodgroup");
        string ec = getValidatedInput("Enter Emergency Contact (10 digits): ", "phone");

        string uhid = generateUHID();
        cout << "\n  [OK] UHID Auto-Generated: " << uhid << endl;
        Patient p(name, age, gender, phone, uhid, bg, ec); // Object Creation: Patient Object (Parameterized Constructor Call)

        printLine();
        cout << "  Enter allergies (comma separated, or 'none'): ";
        string alg; getline(cin, alg);
        if (alg != "none" && alg != "None" && alg != "NONE") {
            stringstream ss(alg); string t;
            while (getline(ss, t, ',')) { t = trim(t); if (!t.empty()) p.addAllergy(t); }
        }

        printLine();
        cout << "  --- Lifestyle Information ---" << endl;
        p.setIsSmoker(getBoolInput("Is patient a smoker?"));
        p.setDoesExercise(getBoolInput("Does patient exercise regularly?"));
        p.setDrinksAlcohol(getBoolInput("Does patient drink alcohol?"));
        p.setFamilyHeartHistory(getBoolInput("Family history of heart disease?"));

        printLine();
        cout << "  --- Initial Vitals ---" << endl;
        float bpSys = getFloatInput("BP Systolic (mmHg): "), bpDia = getFloatInput("BP Diastolic (mmHg): ");
        float sugar = getFloatInput("Blood Sugar (mg/dL): "), hr = getFloatInput("Heart Rate (bpm): ");
        float temp = getFloatInput("Temperature (F): "), spo2 = getFloatInput("SpO2 (%): ");
        float weight = getFloatInput("Weight (kg): "), height = getFloatInput("Height (cm): ");

        Vitals v = {bpSys, bpDia, sugar, hr, temp, spo2, weight, height};
        p.addVisit(Visit(1, currentDate(), "Registration", "Admin", "Initial Assessment", v)); // Object Creation: Visit Object

        float bmi = p.getBMI();
        cout << "\n  BMI Auto-Calculated: " << fixed << setprecision(1) << bmi << endl;
        vitalValidator.validateAllVitals(bpSys, bpDia, sugar, hr, temp, spo2, bmi);

        RiskCalculator::displayRiskReport(age, (sugar > 140), bpSys, p.getIsSmoker(), bmi, p.getFamilyHeartHistory(), p.getDoesExercise(), p.getDrinksAlcohol(), false); // Static Function Call (Report Generation)

        patients[uhid] = p;
        saveToFile();
        logAudit("ADD", uhid, "Patient '" + name + "' registered");
        cout << "\n  [OK] PATIENT REGISTERED SUCCESSFULLY!\n  UHID: " << uhid << " | Name: " << name << endl;
    }

    void searchPatient() { // Database Operation: Search Patient
        printHeader("SEARCH PATIENT");
        if (patients.empty()) { cout << "  [!] Database is empty." << endl; return; }

        cout << "  1. By UHID  2. By Name  3. By Phone\n  Enter choice (1-3): ";
        string cStr; getline(cin, cStr);
        int choice = 0; try { choice = stoi(cStr); } catch (...) { return; }

        vector<Patient*> results;
        if (choice == 1) {
            Patient* p = findPatient(getValidatedInput("Enter UHID: ", "string"));
            if (p && p->getIsActive()) results.push_back(p);
        } else if (choice == 2) {
            string q = toUpper(trim(getValidatedInput("Enter Name: ", "string")));
            for (auto& pair : patients) {
                if (toUpper(pair.second.getName()).find(q) != string::npos && pair.second.getIsActive())
                    results.push_back(&pair.second);
            }
        } else if (choice == 3) {
            string phone = getValidatedInput("Enter Phone: ", "string");
            for (auto& pair : patients) {
                if (pair.second.getContact() == phone && pair.second.getIsActive())
                    results.push_back(&pair.second);
            }
        }

        if (results.empty()) { cout << "  [!] No matching active patient found." << endl; return; }

        printLine();
        cout << left << setw(18) << "  UHID" << setw(22) << "Name" << setw(5) << "Age" << setw(8) << "Gender" << setw(10) << "Status" << endl;
        printLine();
        for (auto p : results) {
            cout << "  " << left << setw(16) << p->getUhid() << setw(22) << p->getName() << setw(5) << p->getAge() << setw(8) << p->getGender() << (p->getIsActive() ? "Active" : "Inactive") << endl;
        }
        printLine();

        if (getBoolInput("View full dashboard?")) {
            Patient* p = (results.size() == 1) ? results[0] : nullptr;
            if (!p) {
                string input = trim(getValidatedInput("Enter patient number or UHID: ", "string"));
                try {
                    int idx = stoi(input);
                    if (idx >= 1 && idx <= (int)results.size()) p = results[idx - 1];
                } catch (...) { p = findPatient(input); }
            }
            if (p) displayPatientDashboard(*p);
        }
    }

    void updatePatient() { // Database Operation: Update Patient
        printHeader("UPDATE PATIENT RECORD");
        Patient* p = findPatient(getValidatedInput("Enter Patient UHID: ", "string"));
        if (!p || !p->getIsActive()) { cout << "  [!] Patient not found or inactive." << endl; return; }

        cout << "\n  1. Personal Info  2. Add Visit  3. Add Medicine  4. Add Allergy  5. Lifestyle\n  Choice: ";
        string cStr; getline(cin, cStr);
        int ch = 0; try { ch = stoi(cStr); } catch (...) { return; }

        if (ch == 1) {
            cout << "  New Name (Enter to keep): "; string nn; getline(cin, nn); if (!nn.empty()) p->setName(nn);
            cout << "  New Phone (Enter to keep): "; string np; getline(cin, np); if (np.length() == 10) p->setContact(np);
            logAudit("UPDATE_INFO", p->getUhid(), "Personal info updated");
        } else if (ch == 2) {
            string hosp = getValidatedInput("Hospital Name: ", "string"), doc = getValidatedInput("Doctor Name: ", "string");
            string diag = getValidatedInput("Diagnosis: ", "string");
            float bpSys = getFloatInput("BP Systolic: "), bpDia = getFloatInput("BP Diastolic: ");
            float sugar = getFloatInput("Blood Sugar: "), hr = getFloatInput("Heart Rate: ");
            float temp = getFloatInput("Temperature (F): "), spo2 = getFloatInput("SpO2 (%): ");
            float weight = getFloatInput("Weight (kg): "), height = getFloatInput("Height (cm): ");

            Vitals v = {bpSys, bpDia, sugar, hr, temp, spo2, weight, height};
            int vNum = (int)p->getVisitHistory().size() + 1;
            p->addVisit(Visit(vNum, currentDate(), hosp, doc, diag, v));
            vitalValidator.validateAllVitals(bpSys, bpDia, sugar, hr, temp, spo2, p->getBMI());
            logAudit("ADD_VISIT", p->getUhid(), "Visit #" + to_string(vNum) + " - " + diag);
        } else if (ch == 3) {
            string medName = getValidatedInput("Medicine Name: ", "string");
            vector<string> conflicts = drugDB.checkAllInteractions(medName, getCurrentMedNames(*p));
            bool allergyConflict = allergyMapper.performAllergyCheck(medName, getAllergiesSet(*p));

            if (!conflicts.empty() || allergyConflict) {
                if (!getBoolInput("Safety conflict detected! Proceed anyway? (RISKY)")) {
                    cout << "  [OK] Prescription cancelled." << endl; return;
                }
            }
            string dose = getValidatedInput("Dosage: ", "string"), freq = getValidatedInput("Frequency: ", "string");
            string target = getValidatedInput("Target Vital: ", "string");
            float curVal = getFloatInput("Current value of " + target + ": ");
            p->addMedicine(Medicine(medName, dose, freq, currentDate(), target, curVal)); // Object Creation: Medicine Object
            logAudit("ADD_MED", p->getUhid(), medName + " " + dose);
        } else if (ch == 4) {
            string alg = getValidatedInput("Enter allergy to add: ", "string");
            p->addAllergy(alg);
            logAudit("ADD_ALLERGY", p->getUhid(), alg);
        } else if (ch == 5) {
            p->setIsSmoker(getBoolInput("Smoker?")); p->setDoesExercise(getBoolInput("Exercise?"));
            p->setDrinksAlcohol(getBoolInput("Alcohol?")); p->setFamilyHeartHistory(getBoolInput("Family Heart History?"));
            logAudit("UPDATE_LIFESTYLE", p->getUhid(), "Lifestyle updated");
        }
        saveToFile();
    }

    void deletePatient() { // Database Operation: Soft Delete Patient
        printHeader("DELETE PATIENT");
        Patient* p = findPatient(getValidatedInput("Enter UHID to delete: ", "string"));
        if (!p) { cout << "  [!] Patient not found!" << endl; return; }

        cout << "  Confirm Deletion for: " << p->getName() << " (" << p->getUhid() << ")" << endl;
        if (getValidatedInput("Type UHID to confirm: ", "string") == p->getUhid()) {
            p->setIsActive(false);
            saveToFile();
            logAudit("DELETE", p->getUhid(), "Patient soft-deleted");
            cout << "  [OK] Patient deactivated (soft delete)." << endl;
        } else {
            cout << "  [!] UHID mismatch. Deletion cancelled." << endl;
        }
    }

    void displayPatient() {
        Patient* p = findPatient(getValidatedInput("Enter Patient UHID: ", "string"));
        if (!p) { cout << "  [!] Patient not found!" << endl; return; }
        displayPatientDashboard(*p);
    }

    void displayPatientDashboard(Patient& p) { // Report Generation: Patient Health Dashboard
        p.display(); // Runtime Polymorphism Call (Patient::display)
        vector<Visit> visits = p.getVisitHistory();
        if (!visits.empty()) {
            cout << "\n  --- COMPLETE VISIT HISTORY ---" << endl;
            printLine();
            cout << left << setw(5) << "  #" << setw(12) << "Date" << setw(20) << "Hospital" << setw(25) << "Diagnosis" << endl;
            printLine();
            for (const auto& v : visits) {
                cout << "  " << left << setw(3) << v.getVisitId() << setw(12) << v.getDate() << setw(20) << v.getHospitalName() << setw(25) << v.getDiagnosis() << endl;
            }
            printLine();

            Visit* latest = p.getLatestVisit();
            if (latest) {
                Vitals v = latest->getVitals();
                RiskCalculator::displayRiskReport(p.getAge(), (v.sugar > 140), v.bpSystolic, p.getIsSmoker(), p.getBMI(), p.getFamilyHeartHistory(), p.getDoesExercise(), p.getDrinksAlcohol(), false);
                vitalValidator.validateAllVitals(v.bpSystolic, v.bpDiastolic, v.sugar, v.heartRate, v.temperature, v.spo2, p.getBMI());
            }
        }
        displayTreatmentEffectiveness(p);
        logAudit("VIEW", p.getUhid(), "Dashboard viewed");
    }

    void displayTreatmentEffectiveness(Patient& p) { // Report Generation: Medicine Effectiveness
        vector<Medicine> meds = p.getCurrentMedicines();
        if (meds.empty()) { cout << "  No active medicines prescribed." << endl; return; }

        cout << "\n+--------------------------------------------------------------+\n"
             << "|                TREATMENT EFFECTIVENESS                       |\n"
             << "+------------------+----------+--------+--------+-------------+\n"
             << "| Medicine         | Target   | Before | Now    | Effective   |\n"
             << "+------------------+----------+--------+--------+-------------+\n";
        for (const auto& m : meds) {
            float eff = m.getEffectiveness();
            string effStr = (eff > 15) ? "[OK] " + to_string((int)eff) + "%" : (eff > 0) ? "[!]  " + to_string((int)eff) + "%" : "Tracking...";
            cout << "| " << left << setw(16) << m.getName() << " | " << setw(8) << m.getTargetVital() << " | "
                 << setw(6) << (int)m.getBeforeValue() << " | " << setw(6) << (int)m.getCurrentValue() << " | "
                 << setw(11) << effStr << " |\n";
        }
        cout << "+------------------+----------+--------+--------+-------------+\n";
    }

    void displayAllPatients() { // Report Generation: All Patients Summary
        printHeader("ALL PATIENTS");
        if (patients.empty()) { cout << "  Database is empty." << endl; return; }

        cout << left << setw(18) << "  UHID" << setw(22) << "Name" << setw(5) << "Age" << setw(5) << "Gen" << setw(8) << "Blood" << setw(10) << "Status" << endl;
        printLine();
        int active = 0;
        for (auto& pair : patients) {
            Patient& p = pair.second;
            cout << "  " << left << setw(16) << p.getUhid() << setw(22) << p.getName() << setw(5) << p.getAge() << setw(5) << p.getGender() << setw(8) << p.getBloodGroup() << (p.getIsActive() ? "Active" : "Inactive") << endl;
            if (p.getIsActive()) active++;
        }
        printLine();
        cout << "  Total: " << patients.size() << " | Active: " << active << " | Inactive: " << (patients.size() - active) << endl;
    }

    void saveToFile() { // File Handling: Save Database (ofstream)
        ofstream out(dataDir + "patients.dat");
        if (!out) return;
        out << uhidCounter << "\n" << patients.size() << "\n";
        for (auto& pair : patients) {
            pair.second.serialize(out);
            out << "---\n";
        }
        out.close();
    }

    void loadFromFile() { // File Handling: Load Database (ifstream)
        ifstream in(dataDir + "patients.dat");
        if (!in.is_open()) return;
        string line;
        if (getline(in, line) && !line.empty()) uhidCounter = stoi(line);
        int count = 0;
        if (getline(in, line) && !line.empty()) count = stoi(line);

        for (int i = 0; i < count; i++) {
            Patient p; // Object Creation: Patient Object (Default Constructor Call)
            p.deserialize(in);
            if (!p.getUhid().empty()) patients[p.getUhid()] = p;
            getline(in, line);
        }
        in.close();
    }

    void logAudit(string action, string uhid, string details) { // File Handling: Audit Log
        ofstream out(dataDir + "audit.log", ios::app);
        if (out) out << "[" << currentTimestamp() << "] " << action << " | " << uhid << " | " << details << "\n";
    }

    set<string> getAllergiesSet(Patient& p) {
        set<string> res;
        vector<string> common = {"Penicillin", "Sulfa", "Sulfonamide", "NSAID", "Aspirin", "Ibuprofen", "Codeine", "Morphine", "Cephalosporin", "Statin", "ACE_Inhibitor"};
        for (const string& a : common) if (p.hasAllergy(a)) res.insert(a);
        return res;
    }
};

#endif
