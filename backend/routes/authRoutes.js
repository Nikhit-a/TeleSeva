const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/auth/sync
// Called right after a user logs in / signs up via Firebase on the frontend.
// Creates the corresponding MongoDB user record on first login, or returns
// the existing one. Keeps our app-level user data (role, location, etc.)
// separate from Firebase's own auth record.
router.post('/sync', authMiddleware, async (req, res) => {
  try {
    const { uid, email, name } = req.user;
    const { role, phone, preferredLanguage, location } = req.body;

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        email,
        name: name || req.body.name || email.split('@')[0],
        role: role || 'patient',
        phone,
        preferredLanguage: preferredLanguage || 'en',
        location
      });
    }

    res.json({ user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to sync user' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ error: 'User not found. Call /sync first.' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
