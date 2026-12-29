#ifndef DRUG_DATABASE_H // Header Guard
#define DRUG_DATABASE_H

#include <iostream>
#include <string>
#include <vector>
#include <map>
#include <fstream>
#include <sstream>
#include <iomanip>

using namespace std;

struct DrugInteraction { // Structure: DrugInteraction
    string drug1;
    string drug2;
    string severity;
    string reason;
};

class DrugDatabase { // Class Name: DrugDatabase
private: // Private Data Members (Encapsulation)
    vector<DrugInteraction> interactions; // STL Vector Container
    map<string, vector<string>> alternatives; // STL Map Container

    void initAlternatives() { // Private Member Function (Abstraction)
        alternatives["Aspirin"]       = alternatives["Ibuprofen"] = alternatives["Naproxen"] = alternatives["Diclofenac"] = {"Paracetamol", "Celecoxib"};
        alternatives["Warfarin"]      = {"Heparin (under supervision)"};
        alternatives["Metformin"]     = {"Glimepiride", "Insulin"};
        alternatives["Atorvastatin"]  = alternatives["Simvastatin"] = {"Rosuvastatin", "Pravastatin"};
        alternatives["Ciprofloxacin"] = {"Azithromycin", "Amoxicillin"};
        alternatives["Amoxicillin"]   = {"Azithromycin", "Ciprofloxacin"};
        alternatives["Lisinopril"]    = {"Amlodipine", "Losartan"};
        alternatives["Amlodipine"]    = {"Lisinopril", "Losartan"};
    }

public: // Public Member Functions
    DrugDatabase() { initAlternatives(); } // Default Constructor

    void loadFromFile(string filename) { // File Handling: Load Drug Interactions (ifstream)
        ifstream file(filename);
        if (!file.is_open()) return;
        string line;
        while (getline(file, line)) {
            if (line.empty() || line[0] == '#') continue;
            stringstream ss(line);
            string d1, d2, sev, reason;
            if (getline(ss, d1, ',') && getline(ss, d2, ',') && getline(ss, sev, ',') && getline(ss, reason))
                interactions.push_back({d1, d2, sev, reason});
        }
        cout << "    [OK] Loaded " << interactions.size() << " drug interaction pairs." << endl;
    }

    bool hasInteraction(string drug1, string drug2) {
        for (const auto& i : interactions)
            if ((i.drug1 == drug1 && i.drug2 == drug2) || (i.drug1 == drug2 && i.drug2 == drug1)) return true;
        return false;
    }

    DrugInteraction getInteraction(string drug1, string drug2) {
        for (const auto& i : interactions)
            if ((i.drug1 == drug1 && i.drug2 == drug2) || (i.drug1 == drug2 && i.drug2 == drug1)) return i;
        return {"", "", "", "No interaction found"};
    }

    vector<string> getAlternatives(string drug) {
        return (alternatives.count(drug)) ? alternatives[drug] : vector<string>{"Consult doctor for alternatives"};
    }

    void displayAlert(const DrugInteraction& inter) { // Report Generation: Drug Interaction Alert
        string sevBar = (inter.severity == "HIGH") ? "[==========] HIGH" : (inter.severity == "MEDIUM") ? "[======....] MEDIUM" : "[===.......] LOW";
        cout << "\n+--------------------------------------------------------------+\n"
             << "|              *** DRUG INTERACTION ALERT ***                  |\n"
             << "+--------------------------------------------------------------+\n"
             << "| Conflict:  " << left << setw(48) << (inter.drug1 + " + " + inter.drug2) << " |\n"
             << "| Severity:  " << left << setw(48) << sevBar << " |\n"
             << "| Risk:      " << left << setw(48) << inter.reason << " |\n"
             << "| Safe Alternatives:                                           |\n";
        for (const string& alt : getAlternatives(inter.drug1))
            cout << "|   -> " << left << setw(54) << alt << " |\n";
        cout << "| [1] Add anyway  [2] Use alternative  [3] Cancel              |\n"
             << "+--------------------------------------------------------------+\n";
    }

    vector<string> checkAllInteractions(string newDrug, vector<string> currentMeds) { // Drug-Drug Interaction Checker
        vector<string> conflicts;
        if (currentMeds.empty()) return conflicts;
        cout << "\n    Checking " << newDrug << " against " << currentMeds.size() << " current medicine(s)..." << endl;
        for (const string& med : currentMeds) {
            if (hasInteraction(newDrug, med)) {
                conflicts.push_back(med);
                displayAlert(getInteraction(newDrug, med));
            } else {
                cout << "    " << newDrug << " vs " << med << " ... [OK] No conflict" << endl;
            }
        }
        if (conflicts.empty()) cout << "    [OK] No drug interactions found. Safe to prescribe." << endl;
        return conflicts;
    }

    int getCount() const { return interactions.size(); } // Getter (Encapsulation)
};

#endif
