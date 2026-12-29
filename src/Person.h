#ifndef PERSON_H // Header Guard
#define PERSON_H

#include <iostream>
#include <string>

using namespace std;

class Person { // Abstract Base Class (Abstraction): Person
protected: // Protected Data Members (Encapsulation & Inheritance)
    string name;
    int age;
    char gender;
    string contact;

public: // Public Member Functions
    Person(string n = "", int a = 0, char g = 'O', string c = "") // Parameterized Constructor with Default Arguments
        : name(n), age(a), gender(g), contact(c) {} // Member Initializer List

    virtual ~Person() {} // Virtual Destructor

    string getName() const { return name; } // Getter (Encapsulation)
    int getAge() const { return age; }
    char getGender() const { return gender; }
    string getContact() const { return contact; }

    void setName(string n) { name = n; } // Setter (Encapsulation)
    void setAge(int a) { age = a; }
    void setGender(char g) { gender = g; }
    void setContact(string c) { contact = c; }

    virtual void display() = 0; // Pure Virtual Function (Abstraction & Runtime Polymorphism)
};

#endif
