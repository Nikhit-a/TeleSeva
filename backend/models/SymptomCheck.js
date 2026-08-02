const mongoose = require('mongoose');

const SymptomCheckSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    symptoms: [{ type: String, required: true }],
    age: { type: Number },
    sex: { type: String, enum: ['male', 'female', 'other'] },
    result: {
      riskLevel: { type: String, enum: ['low', 'moderate', 'high', 'emergency'] },
      possibleConditions: [
        {
          condition: String,
          confidence: Number // 0-1 score returned by the AI service
        }
      ],
      recommendation: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SymptomCheck', SymptomCheckSchema);
