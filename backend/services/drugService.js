const fs = require('fs');
const path = require('path');

const interactionsFilePath = path.join(__dirname, '../../data/drug_interactions.txt');
const familiesFilePath = path.join(__dirname, '../../data/drug_families.txt');

class DrugService { // Class Name: DrugService
    getInteractions() { // File I/O: Read Drug Interactions
        if (!fs.existsSync(interactionsFilePath)) return [];
        const content = fs.readFileSync(interactionsFilePath, 'utf8');
        const lines = content.split(/\r?\n/).filter(l => l.trim());
        return lines.map(line => {
            const [drug1, drug2, severity, reason] = line.split(',');
            return { drug1, drug2, severity, reason };
        });
    }

    getFamilies() { // File I/O: Read Drug Families
        if (!fs.existsSync(familiesFilePath)) return [];
        const content = fs.readFileSync(familiesFilePath, 'utf8');
        const lines = content.split(/\r?\n/).filter(l => l.trim());
        return lines.map(line => {
            const [drugName, familyName] = line.split(',');
            return { drugName, familyName };
        });
    }

    checkInteraction(drug, currentMeds) { // Drug-Drug Interaction Checker
        const interactions = this.getInteractions();
        const results = [];
        for (let med of currentMeds) {
            const found = interactions.find(
                i => (i.drug1.toLowerCase() === drug.toLowerCase() && i.drug2.toLowerCase() === med.toLowerCase()) ||
                     (i.drug2.toLowerCase() === drug.toLowerCase() && i.drug1.toLowerCase() === med.toLowerCase())
            );
            if (found) {
                results.push(found);
            }
        }
        return results;
    }

    checkAllergy(drug, allergies) { // Cross-Family Allergy Checker
        const families = this.getFamilies();
        const drugFamilyInfo = families.find(f => f.drugName.toLowerCase() === drug.toLowerCase());
        const drugFamily = drugFamilyInfo ? drugFamilyInfo.familyName : null;

        for (let allergy of allergies) {
            if (allergy.toLowerCase() === drug.toLowerCase()) {
                return { hasAllergy: true, allergy, drugFamily: drugFamily || 'Exact Match', reason: `Patient has a recorded direct allergy to ${allergy}.` };
            }
            if (drugFamily && allergy.toLowerCase() === drugFamily.toLowerCase()) {
                return { hasAllergy: true, allergy, drugFamily, reason: `${drug} belongs to the ${drugFamily} family, and patient is allergic to ${allergy}.` };
            }
        }
        return { hasAllergy: false };
    }
}

module.exports = new DrugService(); // Object Creation (Singleton Constructor Call)
