#ifndef DOCTOR_H // Header Guard
#define DOCTOR_H

#include <iostream>
#include <string>
#include "Person.h"

using namespace std;

class Doctor : public Person { // Derived Class: Doctor (Hierarchical Inheritance from Person)
private: // Private Data Members (Encapsulation)
    string specialization;
    string licenseNumber;

public: // Public Member Functions
    Doctor(string n = "", int a = 0, char g = 'O', string c = "", string spec = "General Physician", string lic = "DOC-001") // Parameterized Constructor with Default Arguments
        : Person(n, a, g, c), specialization(spec), licenseNumber(lic) {} // Base Class Constructor Call & Initializer List

    string getSpecialization() const { return specialization; } // Getter (Encapsulation)
    string getLicenseNumber() const { return licenseNumber; }

    void setSpecialization(string s) { specialization = s; } // Setter (Encapsulation)
    void setLicenseNumber(string l) { licenseNumber = l; }

    void display() override { // Function Overriding (Runtime Polymorphism)
        cout << "Doctor: " << name << " | Specialization: " << specialization << " | License: " << licenseNumber << endl;
    }
};

#endif
