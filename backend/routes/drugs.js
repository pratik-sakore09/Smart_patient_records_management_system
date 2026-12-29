const express = require('express');
const router = express.Router(); // Express Router: Drug Safety API
const drugService = require('../services/drugService');

router.get('/interactions', (req, res) => { // REST API Endpoint (GET)
    res.json(drugService.getInteractions());
});

router.post('/check-interaction', (req, res) => { // Drug-Drug Interaction API
    const { drug, currentMeds } = req.body;
    if (!drug || !currentMeds) return res.status(400).json({ error: 'Missing drug or currentMeds' });
    const results = drugService.checkInteraction(drug, currentMeds);
    res.json({ interactions: results });
});

router.post('/check-allergy', (req, res) => { // Cross-Family Allergy Check API
    const { drug, allergies } = req.body;
    if (!drug || !allergies) return res.status(400).json({ error: 'Missing drug or allergies' });
    const result = drugService.checkAllergy(drug, allergies);
    res.json(result);
});

router.get('/families', (req, res) => {
    res.json(drugService.getFamilies());
});

module.exports = router;
