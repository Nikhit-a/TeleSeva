const admin = require('firebase-admin');

// Initializes Firebase Admin using service account credentials from env vars.
// This lets the backend verify Firebase ID tokens sent by the React frontend
// (Firebase Authentication is handled client-side; the backend just verifies).
function initFirebase() {
  if (admin.apps.length) return admin;

  const privateKey = process.env.FIREBASE_PRIVATE_KEY
    ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (!process.env.FIREBASE_PROJECT_ID || !privateKey) {
    console.warn(
      '[firebase] Admin credentials not fully set — auth middleware will reject all requests until configured.'
    );
    return admin;
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey
    })
  });

  return admin;
}

module.exports = initFirebase();
