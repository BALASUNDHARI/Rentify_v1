/**
 * Rentify – Backend Test Data Seed
 * Run: node Backend/seed/seedTestUsers.js
 *
 * Creates 10 realistic test user accounts across all verification states.
 * Safe to re-run — existing emails are skipped.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') })

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const MONGO_URI = process.env.MONGO_URI
if (!MONGO_URI) {
  console.error('❌  MONGO_URI not found in Backend/.env')
  process.exit(1)
}

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    campusDomain: { type: String, default: '', trim: true },
    emailVerified: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['pending_email', 'pending_admin', 'verified', 'rejected'],
      default: 'pending_email',
    },
    otpHash: { type: String, default: null },
    otpExpiry: { type: Date, default: null },
    adminReviewNote: { type: String, default: '', trim: true },
    verifiedAt: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
)

const User = mongoose.model('User', userSchema)

const TEST_PASSWORD = 'Test@12345'

const testUsers = [
  // ── 5 pending_admin (OTP done, waiting for admin) ──────────────────
  { name: 'Priya Sharma',    email: 'priya.sharma@srmist.edu.in',   campusDomain: 'srmist.edu.in',   emailVerified: true,  isVerified: false, verificationStatus: 'pending_admin' },
  { name: 'Arjun Mehta',    email: 'arjun.mehta@vit.ac.in',        campusDomain: 'vit.ac.in',       emailVerified: true,  isVerified: false, verificationStatus: 'pending_admin' },
  { name: 'Divya Nair',     email: 'divya.nair@iitm.ac.in',        campusDomain: 'iitm.ac.in',      emailVerified: true,  isVerified: false, verificationStatus: 'pending_admin' },
  { name: 'Karan Reddy',    email: 'karan.reddy@srmist.edu.in',    campusDomain: 'srmist.edu.in',   emailVerified: true,  isVerified: false, verificationStatus: 'pending_admin' },
  { name: 'Sneha Verma',    email: 'sneha.verma@university.ac.in', campusDomain: 'university.ac.in',emailVerified: true,  isVerified: false, verificationStatus: 'pending_admin' },

  // ── 2 verified (approved) ──────────────────────────────────────────
  { name: 'Rohan Kumar',    email: 'rohan.kumar@vit.ac.in',        campusDomain: 'vit.ac.in',       emailVerified: true,  isVerified: true,  verificationStatus: 'verified',     adminReviewNote: 'Looks good. Profile validated.', verifiedAt: new Date() },
  { name: 'Ananya Singh',   email: 'ananya.singh@iitm.ac.in',      campusDomain: 'iitm.ac.in',      emailVerified: true,  isVerified: true,  verificationStatus: 'verified',     adminReviewNote: 'Verified via dean confirmation.', verifiedAt: new Date() },

  // ── 2 rejected ────────────────────────────────────────────────────
  { name: 'Vikram Patel',   email: 'vikram.patel@srmist.edu.in',   campusDomain: 'srmist.edu.in',   emailVerified: true,  isVerified: false, verificationStatus: 'rejected',     adminReviewNote: 'Email domain mismatch with enrollment record.' },
  { name: 'Meena Joshi',    email: 'meena.joshi@college.edu',       campusDomain: 'college.edu',     emailVerified: true,  isVerified: false, verificationStatus: 'rejected',     adminReviewNote: 'Duplicate account detected. Please contact admin.' },

  // ── 1 pending_email (not yet OTP verified) ─────────────────────────
  { name: 'Suresh Pillai',  email: 'suresh.pillai@srmist.edu.in',  campusDomain: 'srmist.edu.in',   emailVerified: false, isVerified: false, verificationStatus: 'pending_email' },
]

async function seed() {
  console.log('🔌  Connecting to MongoDB…')
  await mongoose.connect(MONGO_URI)
  console.log('✅  Connected.\n')

  const passwordHash = await bcrypt.hash(TEST_PASSWORD, 10)

  let created = 0
  let skipped = 0

  for (const userData of testUsers) {
    const exists = await User.findOne({ email: userData.email })
    if (exists) {
      console.log(`⏭   Skip (exists): ${userData.email}`)
      skipped++
      continue
    }

    await User.create({ ...userData, password: passwordHash })
    console.log(`✅  Created [${userData.verificationStatus.padEnd(14)}] ${userData.name} <${userData.email}>`)
    created++
  }

  console.log(`\n────────────────────────────────────────`)
  console.log(`📊  Done — ${created} created, ${skipped} skipped.`)
  console.log(`\n🔑  All test users share password: ${TEST_PASSWORD}`)
  console.log(`   Admin login: admin@rentify.local / Admin@12345`)
  console.log(`────────────────────────────────────────\n`)

  await mongoose.disconnect()
  process.exit(0)
}

seed().catch(err => {
  console.error('❌  Seed failed:', err.message)
  process.exit(1)
})
