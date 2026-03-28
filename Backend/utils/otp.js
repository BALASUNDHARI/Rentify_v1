const bcrypt = require('bcryptjs')

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

async function createOtpPayload() {
  const otp = generateOtp()
  const otpHash = await bcrypt.hash(otp, 10)
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000)

  return { otp, otpHash, otpExpiry }
}

async function verifyOtp(inputOtp, otpHash) {
  if (!inputOtp || !otpHash) {
    return false
  }

  return bcrypt.compare(inputOtp, otpHash)
}

module.exports = {
  createOtpPayload,
  verifyOtp,
}
