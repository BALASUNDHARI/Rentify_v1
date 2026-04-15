const express = require('express')
const {
  forgotPassword,
  getCurrentUser,
  login,
  register,
  resendOtp,
  resetPassword,
  updateProfile,
  verifyEmailOtp,
} = require('../controllers/authController')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/forgot-password', forgotPassword)
router.post('/reset-password', resetPassword)
router.post('/verify-otp', verifyEmailOtp)
router.post('/resend-otp', resendOtp)
router.get('/me', requireAuth, getCurrentUser)
router.patch('/profile', requireAuth, updateProfile)

module.exports = router
