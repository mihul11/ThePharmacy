const express = require('express');
const router = express.Router();
const data = require('../data');

// Home page - medicine listing with search
router.get('/', (req, res) => {
    const search = req.query.search || '';
    let medicines = [...data.medicines];

    if (search) {
        const lowerSearch = search.toLowerCase();
        medicines = medicines.filter(med => med.name.toLowerCase().includes(lowerSearch));
    }

    // sort ascending
    medicines.sort((a, b) => a.name.localeCompare(b.name));

    res.render('index', {
        title: 'ThePharmacy — Your Clinic Pharmacy',
        medicines,
        search
    });
});

// API endpoint for AJAX search
router.get('/api/medicines', (req, res) => {
    const search = req.query.search || '';
    let medicines = [...data.medicines];

    if (search) {
        const lowerSearch = search.toLowerCase();
        medicines = medicines.filter(med => med.name.toLowerCase().includes(lowerSearch));
    }

    medicines.sort((a, b) => a.name.localeCompare(b.name));

    res.json(medicines);
});

module.exports = router;
