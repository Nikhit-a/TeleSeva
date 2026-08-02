const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scheduledFor: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending'
    },
    reasonForVisit: { type: String },
    symptomCheckResult: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SymptomCheck'
    },
    roomId: { type: String }, // WebRTC video call room identifier
    notes: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', AppointmentSchema);
