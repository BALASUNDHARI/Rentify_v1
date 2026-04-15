const bcrypt = require('bcryptjs')
const crypto = require('crypto')
const User = require('../models/User')
const { isValidCampusEmail, getAllowedDomains, getEmailDomain } = require('../utils/campus')
const { signToken } = require('../utils/jwt')
const { createOtpPayload, verifyOtp } = require('../utils/otp')
const { createNotification } = require('./notificationController')
const { sendPasswordResetEmail, sendVerificationOtpEmail } = require('../utils/email')

function buildAuthResponse(user, extra = {}) {
  return {
    token: signToken(user),
    user: user.toSafeObject(),
    ...extra,
  }
}

function buildClientUrl(req) {
  return req.get('origin') || process.env.CLIENT_URL || 'http://localhost:5173'
}

function createPasswordResetToken() {
  const token = crypto.randomBytes(32).toString('hex')
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

  return { token, tokenHash, expiresAt }
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' })
    }

    if (!isValidCampusEmail(email)) {
      return res.status(400).json({
        message: 'Use a valid campus email address.',
        allowedDomains: getAllowedDomains(),
      })
    }

    const normalizedEmail = email.toLowerCase().trim()
    const existingUser = await User.findOne({ email: normalizedEmail })

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const { otp, otpHash, otpExpiry } = await createOtpPayload()

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash,
      campusDomain: getEmailDomain(normalizedEmail),
      otpHash,
      otpExpiry,
      verificationStatus: 'pending_email',
      role: 'user',
    })

    try {
      await sendVerificationOtpEmail(user, otp)
    } catch (error) {
      await User.deleteOne({ _id: user._id })
      return res.status(500).json({ message: 'Unable to send verification OTP email. Check your SMTP settings and try again.' })
    }

    return res.status(201).json({
      message: 'Account created. Verify the OTP sent to your campus email.',
      user: user.toSafeObject(),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to register user right now.' })
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    user.lastLoginAt = new Date()
    await user.save()

    return res.json(buildAuthResponse(user))
  } catch (error) {
    return res.status(500).json({ message: 'Unable to log in right now.' })
  }
}

async function verifyEmailOtp(req, res) {
  try {
    const { email, otp } = req.body

    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    if (!user.otpHash || !user.otpExpiry || user.otpExpiry.getTime() < Date.now()) {
      return res.status(400).json({ message: 'OTP is invalid or expired. Please request a new one.' })
    }

    const isValidOtp = await verifyOtp(otp, user.otpHash)

    if (!isValidOtp) {
      return res.status(400).json({ message: 'OTP is invalid or expired. Please request a new one.' })
    }

    user.emailVerified = true
    user.otpHash = null
    user.otpExpiry = null
    user.verificationStatus = user.role === 'admin' ? 'verified' : 'pending_admin'
    user.isVerified = user.role === 'admin'
    user.verifiedAt = user.role === 'admin' ? new Date() : null
    await user.save()

    if (user.role === 'user' && user.verificationStatus === 'pending_admin') {
      createNotification({
        recipient: null,
        isAdminOnly: true,
        type: 'admin_review',
        message: `${user.name} verified their domain and is awaiting admin approval.`,
        link: '/admin'
      })
    }

    return res.json({
      message: user.role === 'admin'
        ? 'Admin email verified successfully.'
        : 'Email verified. Your account is now waiting for admin approval.',
      ...buildAuthResponse(user),
    })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to verify OTP right now.' })
  }
}

async function resendOtp(req, res) {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })

    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }

    if (user.emailVerified) {
      return res.status(400).json({ message: 'Email is already verified.' })
    }

    const previousOtpHash = user.otpHash
    const previousOtpExpiry = user.otpExpiry
    const { otp, otpHash, otpExpiry } = await createOtpPayload()

    user.otpHash = otpHash
    user.otpExpiry = otpExpiry
    await user.save()

    try {
      await sendVerificationOtpEmail(user, otp)
    } catch (error) {
      user.otpHash = previousOtpHash
      user.otpExpiry = previousOtpExpiry
      await user.save()
      return res.status(500).json({ message: 'Unable to send verification OTP email. Check your SMTP settings and try again.' })
    }

    return res.json({
      message: 'A fresh OTP has been sent to your campus email.',
    })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to resend OTP right now.' })
  }
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({ message: 'Email is required.' })
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
    const safeResponse = {
      message: 'If an account exists for that email, a password reset link has been sent.',
    }

    if (!user) {
      return res.json(safeResponse)
    }

    const { token, tokenHash, expiresAt } = createPasswordResetToken()
    const resetUrl = `${buildClientUrl(req)}/reset-password?token=${token}`

    user.passwordResetTokenHash = tokenHash
    user.passwordResetExpiresAt = expiresAt
    await user.save()

    await sendPasswordResetEmail(user, resetUrl)

    return res.json(safeResponse)
  } catch (error) {
    return res.status(500).json({ message: 'Unable to start password reset right now.' })
  }
}

async function resetPassword(req, res) {
  try {
    const { token, password } = req.body

    if (!token || !password) {
      return res.status(400).json({ message: 'Reset token and new password are required.' })
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' })
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    })

    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired.' })
    }

    user.password = await bcrypt.hash(password, 10)
    user.passwordResetTokenHash = null
    user.passwordResetExpiresAt = null
    await user.save()

    return res.json({ message: 'Password reset successful. You can sign in with your new password.' })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to reset password right now.' })
  }
}

async function getCurrentUser(req, res) {
  return res.json({ user: req.user.toSafeObject() })
}

async function updateProfile(req, res) {
  try {
    const { name, currentPassword, newPassword } = req.body
    const user = req.user

    if (name && typeof name === 'string') user.name = name.trim()

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to set a new one.' })
      }
      const bcrypt = require('bcryptjs')
      const valid = await bcrypt.compare(currentPassword, user.password)
      if (!valid) return res.status(400).json({ message: 'Current password is incorrect.' })
      user.password = await bcrypt.hash(newPassword, 10)
    }

    await user.save()
    return res.json({ user: user.toSafeObject(), message: 'Profile updated.' })
  } catch {
    return res.status(500).json({ message: 'Unable to update profile.' })
  }
}

module.exports = {
  forgotPassword,
  getCurrentUser,
  login,
  register,
  resendOtp,
  resetPassword,
  updateProfile,
  verifyEmailOtp,
}
