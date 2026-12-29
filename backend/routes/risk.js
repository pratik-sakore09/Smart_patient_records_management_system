const express = require('express');
const router = express.Router(); // Express Router
const riskService = require('../services/riskService');

router.post('/calculate', (req, res) => { // POST Endpoint: Risk score calculation
    const score = riskService.calculateScore(req.body);
    res.json({ riskScore: score });
});

module.exports = router;
