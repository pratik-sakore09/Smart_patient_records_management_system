#ifndef ALLERGY_MAPPER_H // Header Guard
#define ALLERGY_MAPPER_H

#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <set>
#include <fstream>
#include <sstream>
#include <iomanip>

using namespace std;

class AllergyMapper { // Class Name: AllergyMapper
private: // Private Data Members (Encapsulation)
    map<string, string> drugToFamily; 
    map<string, vector<string>> familyToDrugs;
    map<string, vector<string>> safeAlternativeMap;

    void initSafeAlternatives() { // Private Member Function (Abstraction)
        safeAlternativeMap["Penicillin"]      = {"Azithromycin (Macrolide)", "Ciprofloxacin (Fluoroquinolone)"};
        safeAlternativeMap["Sulfonamide"]     = {"Amoxicillin (Penicillin)", "Azithromycin (Macrolide)"};
        safeAlternativeMap["NSAID"]           = {"Paracetamol (Analgesic)", "Tramadol"};
        safeAlternativeMap["ACE_Inhibitor"]   = {"Amlodipine (CCB)", "Losartan (ARB)"};
        safeAlternativeMap["Beta_Blocker"]    = {"Amlodipine (CCB)", "Lisinopril (ACE Inhibitor)"};
        safeAlternativeMap["Macrolide"]       = {"Amoxicillin (Penicillin)", "Ciprofloxacin"};
        safeAlternativeMap["Fluoroquinolone"] = {"Azithromycin (Macrolide)", "Amoxicillin (Penicillin)"};
        safeAlternativeMap["Cephalosporin"]   = {"Azithromycin (Macrolide)", "Ciprofloxacin"};
    }

public: // Public Member Functions
    AllergyMapper() { initSafeAlternatives(); } // Default Constructor

    void loadFromFile(string filename) { // File Handling: Load Drug Families (ifstream)
        ifstream file(filename);
        if (!file.is_open()) return;
        string line;
        while (getline(file, line)) {
            if (line.empty() || line[0] == '#') continue;
            stringstream ss(line);
            string drug, family;
            if (getline(ss, drug, ',') && getline(ss, family)) {
                drugToFamily[drug] = family;
                familyToDrugs[family].push_back(drug);
            }
        }
        cout << "    [OK] Loaded " << drugToFamily.size() << " drug-family mappings (" << familyToDrugs.size() << " families)." << endl;
    }

    string getFamily(string drugName) {
        return (drugToFamily.count(drugName)) ? drugToFamily[drugName] : "UNKNOWN";
    }

    vector<string> getDrugsInFamily(string family) {
        return (familyToDrugs.count(family)) ? familyToDrugs[family] : vector<string>{};
    }

    bool checkAllergy(string drug, set<string> patientAllergies) { // Cross-Family Allergy Detection
        if (patientAllergies.empty()) return false;
        string family = getFamily(drug);
        if (patientAllergies.count(drug) > 0) return true;
        if (family != "UNKNOWN" && patientAllergies.count(family) > 0) return true;
        for (const string& a : patientAllergies) {
            string af = getFamily(a);
            if (af != "UNKNOWN" && af == family) return true;
        }
        return false;
    }

    vector<string> getSafeAlternatives(string drug, set<string> patientAllergies) {
        string family = getFamily(drug);
        return (safeAlternativeMap.count(family)) ? safeAlternativeMap[family] : vector<string>{"Consult doctor for alternatives"};
    }

    void displayAlert(string drug, set<string> allergies) { // Report Generation: Allergy Alert
        string family = getFamily(drug), triggered = "";
        for (const string& a : allergies) {
            if (a == family || a == drug || getFamily(a) == family) { triggered = a; break; }
        }

        cout << "\n+--------------------------------------------------------------+\n"
             << "|                  *** ALLERGY ALERT ***                       |\n"
             << "+--------------------------------------------------------------+\n"
             << "| Drug:     " << left << setw(49) << drug << " |\n"
             << "| Family:   " << left << setw(49) << family << " |\n"
             << "| Allergy:  Patient is ALLERGIC to " << left << setw(26) << triggered << " |\n"
             << "| Safe Alternatives (different family):                        |\n";
        for (const string& alt : getSafeAlternatives(drug, allergies))
            cout << "|   -> " << left << setw(54) << alt << " |\n";
        cout << "| [1] Add anyway (RISKY)  [2] Cancel prescription             |\n"
             << "+--------------------------------------------------------------+\n";
    }

    bool performAllergyCheck(string drug, set<string> patientAllergies) {
        if (patientAllergies.empty()) return false;
        cout << "\n    Checking " << drug << " against patient allergies..." << endl;
        if (checkAllergy(drug, patientAllergies)) {
            displayAlert(drug, patientAllergies);
            return true;
        }
        cout << "    [OK] No allergy conflict. Safe to prescribe." << endl;
        return false;
    }
};

#endif
