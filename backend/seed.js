// Seeds a few sample doctor profiles for local development/demo purposes.
// Note: these don't have real Firebase auth accounts — they're just for
// populating the "Book a Consultation" doctor list. Run: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const sampleDoctors = [
  {
    firebaseUid: 'demo-doctor-1',
    name: 'Anjali Rao',
    email: 'dr.anjali@teleseva.demo',
    role: 'doctor',
    specialization: 'General Medicine',
    licenseNumber: 'DEMO-0001',
    available: true
  },
  {
    firebaseUid: 'demo-doctor-2',
    name: 'Ramesh Kumar',
    email: 'dr.ramesh@teleseva.demo',
    role: 'doctor',
    specialization: 'Pediatrics',
    licenseNumber: 'DEMO-0002',
    available: true
  },
  {
    firebaseUid: 'demo-doctor-3',
    name: 'Sara Thomas',
    email: 'dr.sara@teleseva.demo',
    role: 'doctor',
    specialization: 'Dermatology',
    licenseNumber: 'DEMO-0003',
    available: true
  }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/teleseva');
  for (const doc of sampleDoctors) {
    await User.updateOne({ firebaseUid: doc.firebaseUid }, doc, { upsert: true });
  }
  console.log('Seeded sample doctors.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
