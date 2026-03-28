const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization
    const token = header && header.startsWith('Bearer ') ? header.slice(7) : null

    if (!token) {
      return res.status(401).json({ message: 'Authentication required.' })
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id)

    if (!user) {
      return res.status(401).json({ message: 'User session is no longer valid.' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' })
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required.' })
  }

  next()
}

function requireVerifiedUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required.' })
  }

  if (req.user.role === 'admin') {
    return next()
  }

  if (!req.user.isVerified || req.user.verificationStatus !== 'verified') {
    return res.status(403).json({
      message: 'Please complete campus verification and wait for admin approval.',
      status: req.user.verificationStatus,
    })
  }

  next()
}

module.exports = {
  requireAdmin,
  requireAuth,
  requireVerifiedUser,
}
