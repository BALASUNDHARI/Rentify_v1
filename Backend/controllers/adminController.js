const User = require('../models/User')

/* ─────────────────────────────────────────────
   GET /api/admin/users
   Query: ?status=pending_admin|pending_email|verified|rejected
          &search=name_or_email
          &page=1&limit=20
─────────────────────────────────────────────── */
async function getAllUsers(req, res) {
  try {
    const { status, search, page = 1, limit = 20 } = req.query
    const filter = { role: 'user' }

    if (status) filter.verificationStatus = status
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { campusDomain: { $regex: search, $options: 'i' } },
      ]
    }

    const skip = (Number(page) - 1) * Number(limit)
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ])

    return res.json({
      users: users.map(u => u.toSafeObject()),
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    })
  } catch {
    return res.status(500).json({ message: 'Unable to load users.' })
  }
}

/* ─────────────────────────────────────────────
   GET /api/admin/users/:userId
─────────────────────────────────────────────── */
async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.userId)
    if (!user || user.role !== 'user') {
      return res.status(404).json({ message: 'User not found.' })
    }
    return res.json({ user: user.toSafeObject() })
  } catch {
    return res.status(500).json({ message: 'Unable to load user.' })
  }
}

/* ─────────────────────────────────────────────
   PATCH /api/admin/users/:userId/review
   { action: 'approve'|'reject', note: '' }
─────────────────────────────────────────────── */
async function reviewUser(req, res) {
  try {
    const { userId } = req.params
    const { action, note } = req.body

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be approve or reject.' })
    }

    const user = await User.findById(userId)
    if (!user || user.role !== 'user') {
      return res.status(404).json({ message: 'User not found.' })
    }
    if (!user.emailVerified) {
      return res.status(400).json({ message: 'User must verify email before admin review.' })
    }

    user.verificationStatus = action === 'approve' ? 'verified' : 'rejected'
    user.isVerified = action === 'approve'
    user.adminReviewNote = String(note || '').trim()
    user.verifiedAt = action === 'approve' ? new Date() : null
    await user.save()

    return res.json({
      message: action === 'approve' ? 'User approved.' : 'User rejected.',
      user: user.toSafeObject(),
    })
  } catch {
    return res.status(500).json({ message: 'Unable to update user status.' })
  }
}

/* ─────────────────────────────────────────────
   PATCH /api/admin/users/:userId/reset-status
   Force back to pending_admin (re-open for review)
─────────────────────────────────────────────── */
async function resetUserStatus(req, res) {
  try {
    const user = await User.findById(req.params.userId)
    if (!user || user.role !== 'user') {
      return res.status(404).json({ message: 'User not found.' })
    }
    if (!user.emailVerified) {
      return res.status(400).json({ message: 'User has not verified their email yet.' })
    }

    user.verificationStatus = 'pending_admin'
    user.isVerified = false
    user.adminReviewNote = ''
    user.verifiedAt = null
    await user.save()

    return res.json({ message: 'User status reset to pending review.', user: user.toSafeObject() })
  } catch {
    return res.status(500).json({ message: 'Unable to reset user status.' })
  }
}

/* ─────────────────────────────────────────────
   DELETE /api/admin/users/:userId
   Hard-delete a user account
─────────────────────────────────────────────── */
async function deleteUser(req, res) {
  try {
    const user = await User.findById(req.params.userId)
    if (!user || user.role !== 'user') {
      return res.status(404).json({ message: 'User not found.' })
    }
    await User.deleteOne({ _id: user._id })
    return res.json({ message: 'User account deleted.' })
  } catch {
    return res.status(500).json({ message: 'Unable to delete user.' })
  }
}

/* ─────────────────────────────────────────────
   GET /api/admin/dashboard
─────────────────────────────────────────────── */
async function getAdminDashboard(req, res) {
  try {
    const [pendingUsers, approvedUsers, rejectedUsers, emailPendingUsers] = await Promise.all([
      User.countDocuments({ role: 'user', verificationStatus: 'pending_admin' }),
      User.countDocuments({ role: 'user', verificationStatus: 'verified' }),
      User.countDocuments({ role: 'user', verificationStatus: 'rejected' }),
      User.countDocuments({ role: 'user', verificationStatus: 'pending_email' }),
    ])

    const queue = await User.find({ role: 'user', verificationStatus: 'pending_admin' }).sort({ createdAt: 1 })

    return res.json({
      stats: { pendingUsers, approvedUsers, rejectedUsers, emailPendingUsers },
      pendingUsersList: queue.map(u => u.toSafeObject()),
    })
  } catch {
    return res.status(500).json({ message: 'Unable to load admin dashboard.' })
  }
}

module.exports = {
  deleteUser,
  getAdminDashboard,
  getAllUsers,
  getUserById,
  resetUserStatus,
  reviewUser,
}
