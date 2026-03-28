const bcrypt = require('bcryptjs')
const User = require('../models/User')

async function bootstrapAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@rentify.local').toLowerCase().trim()
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345'
  const adminName = process.env.ADMIN_NAME || 'Campus Admin'

  const existing = await User.findOne({ email: adminEmail })
  if (existing) {
    if (existing.role !== 'admin' || !existing.isVerified) {
      existing.role = 'admin'
      existing.emailVerified = true
      existing.isVerified = true
      existing.verificationStatus = 'verified'
      existing.verifiedAt = existing.verifiedAt || new Date()
      await existing.save()
    }
    return
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10)

  await User.create({
    name: adminName,
    email: adminEmail,
    password: passwordHash,
    role: 'admin',
    campusDomain: adminEmail.split('@')[1] || 'rentify.local',
    emailVerified: true,
    isVerified: true,
    verificationStatus: 'verified',
    verifiedAt: new Date(),
  })
}

module.exports = bootstrapAdmin
