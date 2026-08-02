"""
TeleSeva AI Symptom Analysis Service
-------------------------------------
A lightweight microservice that gives a preliminary risk assessment based on
reported symptoms. It ships with a transparent, weighted-scoring model so the
project runs out of the box with zero training data or GPU required.

To upgrade to a real TensorFlow classifier:
1. Collect a labeled symptom -> condition dataset (e.g. a public medical
   symptom-checker dataset).
2. Train a multi-label classifier (see train_model.py stub below) and export
   it as a SavedModel.
3. Replace `predict_with_rules()` in the /analyze route with
   `predict_with_tensorflow()`, which loads the SavedModel with
   tf.keras.models.load_model() and runs inference on the vectorized symptoms.

This keeps the API contract identical, so the Node backend and React frontend
don't need to change.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

# --- A small, illustrative knowledge base of symptom -> condition weights ---
# Each condition maps to symptoms and how strongly each symptom implies it.
# This stands in for a trained model until real data is plugged in.
CONDITION_KB = {
    "Common Cold": {"cough": 0.6, "sore throat": 0.6, "runny nose": 0.8, "sneezing": 0.7, "mild fever": 0.4},
    "Influenza (Flu)": {"fever": 0.8, "body ache": 0.7, "chills": 0.6, "fatigue": 0.6, "cough": 0.4},
    "Malaria": {"fever": 0.7, "chills": 0.8, "sweating": 0.6, "headache": 0.5, "nausea": 0.4},
    "Dengue": {"high fever": 0.8, "rash": 0.6, "joint pain": 0.7, "headache": 0.5, "eye pain": 0.5},
    "Gastroenteritis": {"diarrhea": 0.8, "vomiting": 0.7, "stomach pain": 0.6, "nausea": 0.6, "fever": 0.3},
    "Migraine": {"headache": 0.8, "nausea": 0.4, "sensitivity to light": 0.7, "blurred vision": 0.4},
    "Asthma / Respiratory distress": {"difficulty breathing": 0.9, "wheezing": 0.8, "chest tightness": 0.7, "cough": 0.4},
    "Cardiac emergency": {"chest pain": 0.9, "difficulty breathing": 0.7, "left arm pain": 0.7, "sweating": 0.4, "dizziness": 0.4},
}

EMERGENCY_SYMPTOMS = {
    "chest pain", "difficulty breathing", "unconscious", "severe bleeding",
    "stroke symptoms", "seizure", "left arm pain"
}


def normalize(symptoms):
    return [s.strip().lower() for s in symptoms if isinstance(s, str) and s.strip()]


def predict_with_rules(symptoms, age=None, sex=None):
    """Score each known condition against the reported symptoms."""
    normalized = normalize(symptoms)
    scores = {}

    for condition, weights in CONDITION_KB.items():
        score = 0.0
        matched = 0
        for symptom in normalized:
            for known_symptom, weight in weights.items():
                if known_symptom in symptom or symptom in known_symptom:
                    score += weight
                    matched += 1
                    break
        if matched > 0:
            # Normalize by number of symptoms defined for the condition,
            # so conditions with more matched relevant symptoms score higher.
            confidence = min(score / max(len(weights), 1), 1.0)
            scores[condition] = round(confidence, 2)

    possible_conditions = sorted(
        [{"condition": c, "confidence": s} for c, s in scores.items()],
        key=lambda x: x["confidence"],
        reverse=True
    )[:5]

    is_emergency = any(sym in EMERGENCY_SYMPTOMS for sym in normalized)

    if is_emergency:
        risk_level = "emergency"
        recommendation = (
            "Your symptoms may indicate a medical emergency. "
            "Please seek immediate in-person care or call emergency services."
        )
    elif possible_conditions and possible_conditions[0]["confidence"] >= 0.7:
        risk_level = "high"
        recommendation = "Please book a consultation with a doctor as soon as possible."
    elif possible_conditions and possible_conditions[0]["confidence"] >= 0.4:
        risk_level = "moderate"
        recommendation = "Consider booking a telemedicine consultation to review your symptoms."
    else:
        risk_level = "low"
        recommendation = "Monitor your symptoms. Consult a doctor if they worsen or persist beyond a few days."

    if not possible_conditions:
        possible_conditions = [{
            "condition": "No strong match found in knowledge base",
            "confidence": 0.0
        }]

    return {
        "riskLevel": risk_level,
        "possibleConditions": possible_conditions,
        "recommendation": recommendation
    }


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "teleseva-ai-service"})


@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.get_json(force=True) or {}
    symptoms = data.get("symptoms", [])
    age = data.get("age")
    sex = data.get("sex")

    if not symptoms or not isinstance(symptoms, list):
        return jsonify({"error": "symptoms must be a non-empty list of strings"}), 400

    result = predict_with_rules(symptoms, age, sex)
    return jsonify(result)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
