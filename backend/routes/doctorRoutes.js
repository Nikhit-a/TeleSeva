const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/doctors - list available doctors, optionally filtered by specialization
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { specialization } = req.query;
    const filter = { role: 'doctor' };
    if (specialization) filter.specialization = specialization;

    const doctors = await User.find(filter).select('-firebaseUid');
    res.json({ doctors });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

module.exports = router;
