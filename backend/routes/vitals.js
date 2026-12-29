const express = require('express');
const router = express.Router(); // Express Router
const vitalService = require('../services/vitalService');

router.post('/validate', (req, res) => { // POST Endpoint: Vital range validation
    const validation = vitalService.validate(req.body);
    res.json(validation);
});

module.exports = router;
