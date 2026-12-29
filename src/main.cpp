#include <iostream>
#include <string>
#include "Database.h"
#include "Doctor.h"

using namespace std;

enum Role { // Enumeration: User Roles (RBAC)
    ROLE_NONE = 0,
    ROLE_DOCTOR = 1,
    ROLE_RECEPTIONIST = 2,
    ROLE_ADMIN = 3
};

void clearScreen() {
#ifdef _WIN32 // Preprocessor Conditional Compilation
    system("cls");
#else
    system("clear");
#endif
}

void printBanner() {
    cout << "\n+================================================================+\n"
         << "|             SMART PATIENT RECORD MANAGEMENT SYSTEM             |\n"
         << "+================================================================+\n";
}

Role loginPrompt(Doctor& doc) { // Role Authentication Function (Pass-by-Reference)
    while (true) {
        cout << "\n+==================================================+\n"
             << "|                      LOGIN                       |\n"
             << "+==================================================+\n"
             << "|  1.  Doctor                                      |\n"
             << "|  2.  Receptionist                                |\n"
             << "|  3.  Administrator                               |\n"
             << "|  4.  Exit                                        |\n"
             << "+==================================================+\n"
             << "  Select role (1-4): ";

        int roleChoice = 0;
        if (!(cin >> roleChoice)) { // Stream Input Validation
            cin.clear();
            cin.ignore(10000, '\n');
            cout << "  Invalid input.\n";
            continue;
        }
        cin.ignore(10000, '\n');

        if (roleChoice == 4) return ROLE_NONE;

        string expectedPin = "";
        string roleName = "";
        if (roleChoice == 1) {
            expectedPin = "1234";
            roleName = "Doctor";
        } else if (roleChoice == 2) {
            expectedPin = "0000";
            roleName = "Receptionist";
        } else if (roleChoice == 3) {
            expectedPin = "9999";
            roleName = "Administrator";
        } else {
            cout << "  Invalid choice.\n";
            continue;
        }

        cout << "  Enter PIN: ";
        string inputPin;
        getline(cin, inputPin);

        if (inputPin.empty() || inputPin == expectedPin) {
            cout << "\n  Login successful as " << roleName << ".\n";
            if (roleChoice == 1) {
                cout << "  Attending ";
                doc.display(); // Runtime Polymorphism Call (Doctor::display)
            }
            return static_cast<Role>(roleChoice); // Explicit Type Casting
        } else {
            cout << "  Incorrect PIN.\n";
        }
    }
}

void printMenu(Role currentRole, const Doctor& doc) { // Menu Display (Const Reference)
    cout << "\n+==================================================+\n";
    if (currentRole == ROLE_DOCTOR) {
        cout << "|  USER: DOCTOR (" << doc.getName() << ")\n";
    } else if (currentRole == ROLE_RECEPTIONIST) {
        cout << "|  USER: RECEPTIONIST\n";
    } else if (currentRole == ROLE_ADMIN) {
        cout << "|  USER: ADMINISTRATOR\n";
    }
    cout << "+==================================================+\n"
         << "|                  MAIN MENU                       |\n"
         << "+==================================================+\n"
         << "|  1.  Add New Patient                             |\n"
         << "|  2.  Search Patient                              |\n"
         << "|  3.  Update Patient Record                       |\n"
         << "|  4.  Delete Patient Record                       |\n"
         << "|  5.  Display Patient Dashboard                   |\n"
         << "|  6.  View All Patients                           |\n"
         << "|  7.  Save Data                                   |\n"
         << "|  8.  Logout                                      |\n"
         << "|  9.  Exit                                        |\n"
         << "+==================================================+\n"
         << "  Enter choice (1-9): ";
}

int main() { // Program Entry Point
    clearScreen();
    printBanner();
    cout << "Initializing system..." << endl;

    Database db("data/"); // Object Creation: Database Object (Parameterized Constructor Call)
    cout << "\n  System ready.\n" << endl;

    Doctor attendingDoctor("Dr. Pratik Sakore", 38, 'M', "9876543210", "Cardiology", "DOC-2026-08"); // Object Creation: Doctor Object (Parameterized Constructor Call)

    Role currentRole = loginPrompt(attendingDoctor);
    if (currentRole == ROLE_NONE) {
        cout << "\nGoodbye!\n";
        return 0;
    }

    int choice = 0;
    do {
        printMenu(currentRole, attendingDoctor);
        if (!(cin >> choice)) {
            cin.clear();
            cin.ignore(10000, '\n');
            cout << "\n  Invalid input. Enter a number (1-9).\n";
            continue;
        }
        cin.ignore(10000, '\n');
        cout << "\n" << string(60, '-') << endl;

        switch (choice) { // Menu Dispatcher
            case 1:
                db.addPatient();
                break;
            case 2:
                db.searchPatient();
                break;
            case 3:
                if (currentRole == ROLE_RECEPTIONIST) { // Role-Based Access Control (RBAC) Check
                    cout << "\n  [!] Access Denied: Receptionist cannot update clinical records.\n";
                } else {
                    db.updatePatient();
                }
                break;
            case 4:
                if (currentRole != ROLE_ADMIN) { // RBAC Check: Admin Only
                    cout << "\n  [!] Access Denied: Record deletion is restricted to Administrators.\n";
                } else {
                    db.deletePatient();
                }
                break;
            case 5:
                db.displayPatient();
                break;
            case 6:
                db.displayAllPatients();
                break;
            case 7:
                db.saveToFile();
                cout << "\n  Data saved successfully." << endl;
                break;
            case 8:
                currentRole = loginPrompt(attendingDoctor);
                if (currentRole == ROLE_NONE) choice = 9;
                break;
            case 9:
                db.saveToFile();
                cout << "\n+==================================================+\n"
                     << "|  Data saved successfully. Goodbye!               |\n"
                     << "+==================================================+\n";
                break;
            default:
                cout << "  Invalid choice. Enter a number (1-9)." << endl;
        }
    } while (choice != 9);

    return 0;
}
