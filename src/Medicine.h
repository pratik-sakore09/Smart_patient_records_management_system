#ifndef MEDICINE_H // Header Guard
#define MEDICINE_H

#include <iostream>
#include <string>
#include <iomanip>

using namespace std;

class Medicine { // Class Name: Medicine
private: // Private Data Members (Encapsulation)
    string name;
    string dosage;
    string frequency;
    string startDate;
    string targetVital;
    float beforeValue;
    float currentValue;

public: // Public Member Functions
    Medicine(string n = "", string d = "", string f = "", string sd = "", string tv = "", float bv = 0.0f) // Parameterized Constructor with Default Arguments
        : name(n), dosage(d), frequency(f), startDate(sd), targetVital(tv), beforeValue(bv), currentValue(bv) {} // Member Initializer List

    string getName() const { return name; } // Getter (Encapsulation)
    string getDosage() const { return dosage; }
    string getFrequency() const { return frequency; }
    string getStartDate() const { return startDate; }
    string getTargetVital() const { return targetVital; }
    float getBeforeValue() const { return beforeValue; }
    float getCurrentValue() const { return currentValue; }

    void setName(string n) { name = n; } // Setter (Encapsulation)
    void setDosage(string d) { dosage = d; }
    void setFrequency(string f) { frequency = f; }
    void setStartDate(string sd) { startDate = sd; }
    void setTargetVital(string tv) { targetVital = tv; }
    void setBeforeValue(float bv) { beforeValue = bv; }
    void setCurrentValue(float cv) { currentValue = cv; }
    void updateCurrentValue(float val) { currentValue = val; }

    float getEffectiveness() const { // Medicine Effectiveness Calculation
        return (beforeValue == 0.0f) ? 0.0f : ((beforeValue - currentValue) / beforeValue) * 100.0f;
    }

    void display() const { // Report Generation: Medicine Effectiveness
        cout << left << setw(20) << name << setw(15) << dosage << setw(15) << frequency
             << setw(12) << targetVital << setw(10) << fixed << setprecision(2) << getEffectiveness() << "%" << endl;
    }

    friend ostream& operator<<(ostream& os, const Medicine& m) { // Friend Function & Operator Overloading (Compile-time Polymorphism)
        os << "Medicine: " << m.name << " | Dosage: " << m.dosage << " | Freq: " << m.frequency
           << " | For: " << m.targetVital << " | Effectiveness: " << fixed << setprecision(2) << m.getEffectiveness() << "%";
        return os;
    }
};

#endif
