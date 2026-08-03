# TeleSeva — AI-Powered Telemedicine Platform

A full-stack telemedicine platform enabling remote doctor consultations for rural communities. Patients can check their symptoms with an AI-assisted triage tool, book video consultations with doctors, and chat/video call in real time — all in their preferred language.

**Tech Stack:** React.js · Node.js · Express.js · MongoDB · Python (Flask) · WebRTC · Firebase Authentication · Socket.io

- **TeleSeva** - built this for Smart India Hackathon 2025 (Problem Statement - 18)

## Features

- 🔐 **Firebase Authentication** — secure email/password and Google sign-in
- 🩺 **AI Symptom Checker** — a Python microservice gives a preliminary risk assessment (low/moderate/high/emergency) and possible conditions based on reported symptoms
- 📅 **Appointment Booking** — patients pick a doctor and time slot
- 📹 **Real-time Video Consultations** — peer-to-peer WebRTC video/audio + text chat, signaled via Socket.io
- 🌐 **Multilingual UI** — English and Hindi included (i18next), easy to extend to more languages
- 📱 Responsive, accessible design built with Tailwind CSS

## Architecture

```
teleseva/
├── frontend/       React + Vite + Tailwind SPA
├── backend/        Node.js/Express REST API + MongoDB (Mongoose) + Socket.io signaling
└── ai-service/      Python Flask symptom-analysis microservice
```

The frontend authenticates users directly with Firebase. The Firebase ID token
is sent with every API request; the Express backend verifies it server-side
with the Firebase Admin SDK before touching the database. The Node backend
proxies symptom-check requests to the Python AI microservice and stores the
results in MongoDB.

## Getting Started

### 1. Firebase setup
1. Create a project at [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication → Email/Password** and **Google** sign-in providers.
3. Create a **Web App** and copy the config into `frontend/.env` (see `frontend/.env.example`).
4. Go to **Project Settings → Service Accounts**, generate a new private key, and use its values to fill `backend/.env` (see `backend/.env.example`).

### 2. Backend
```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev             # starts on http://localhost:5000
node seed.js             # optional: adds sample doctors for the booking flow
```

### 3. AI microservice
```bash
cd ai-service
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py            # starts on http://localhost:8000
```

### 4. Frontend
```bash
cd frontend
cp .env.example .env   # fill in your Firebase web config
npm install
npm run dev              # starts on http://localhost:5173
```

Open `http://localhost:5173`, sign up, and explore the dashboard, symptom checker, and booking flow.

## Upgrading the AI model

The AI service ships with a transparent, weighted-scoring engine (see
`ai-service/app.py`) so the project runs immediately without any training
data. To plug in a real TensorFlow model trained on a labeled symptom dataset,
replace the `predict_with_rules()` call in the `/analyze` route with a
`tf.keras.models.load_model()`-based inference function — the API contract
stays identical, so nothing else in the stack needs to change.


