const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/appointments - book a new consultation
router.post('/', authMiddleware, async (req, res) => {
  try {
    const patient = await User.findOne({ firebaseUid: req.user.uid });
    if (!patient) return res.status(404).json({ error: 'Patient profile not found' });

    const { doctorId, scheduledFor, reasonForVisit, symptomCheckResultId } = req.body;
    if (!doctorId || !scheduledFor) {
      return res.status(400).json({ error: 'doctorId and scheduledFor are required' });
    }

    const appointment = await Appointment.create({
      patient: patient._id,
      doctor: doctorId,
      scheduledFor,
      reasonForVisit,
      symptomCheckResult: symptomCheckResultId || undefined,
      roomId: crypto.randomBytes(8).toString('hex') // unique WebRTC room
    });

    res.status(201).json({ appointment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
});

// GET /api/appointments/mine - appointments for the logged-in user (as patient or doctor)
router.get('/mine', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const query = user.role === 'doctor' ? { doctor: user._id } : { patient: user._id };
    const appointments = await Appointment.find(query)
      .populate('patient', 'name email')
      .populate('doctor', 'name specialization')
      .sort({ scheduledFor: 1 });

    res.json({ appointments });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
});

// PATCH /api/appointments/:id/status
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ appointment });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

module.exports = router;
