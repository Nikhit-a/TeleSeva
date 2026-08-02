const express = require('express');
const router = express.Router();
const axios = require('axios');
const SymptomCheck = require('../models/SymptomCheck');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// POST /api/symptoms/analyze
// Forwards the patient's reported symptoms to the AI microservice
// (see /ai-service) for a preliminary risk assessment, then stores the result.
router.post('/analyze', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const { symptoms, age, sex } = req.body;
    if (!Array.isArray(symptoms) || symptoms.length === 0) {
      return res.status(400).json({ error: 'symptoms must be a non-empty array' });
    }

    let aiResult;
    try {
      const { data } = await axios.post(`${AI_SERVICE_URL}/analyze`, { symptoms, age, sex });
      aiResult = data;
    } catch (aiErr) {
      console.error('AI service unreachable, falling back to basic triage:', aiErr.message);
      aiResult = basicFallbackTriage(symptoms);
    }

    const record = await SymptomCheck.create({
      user: user._id,
      symptoms,
      age,
      sex,
      result: aiResult
    });

    res.status(201).json({ symptomCheck: record });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to analyze symptoms' });
  }
});

// GET /api/symptoms/history
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const history = await SymptomCheck.find({ user: user._id }).sort({ createdAt: -1 });
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Simple keyword-based fallback used only if the Python AI service is down,
// so the app degrades gracefully instead of failing outright.
function basicFallbackTriage(symptoms) {
  const emergencyKeywords = ['chest pain', 'difficulty breathing', 'unconscious', 'severe bleeding'];
  const lower = symptoms.map((s) => s.toLowerCase());
  const isEmergency = lower.some((s) => emergencyKeywords.some((k) => s.includes(k)));

  return {
    riskLevel: isEmergency ? 'emergency' : 'moderate',
    possibleConditions: [{ condition: 'Unable to reach AI service — general assessment only', confidence: 0.3 }],
    recommendation: isEmergency
      ? 'Seek emergency care immediately or call local emergency services.'
      : 'Please consult a doctor for an accurate assessment. This is a fallback triage only.'
  };
}

module.exports = router;
