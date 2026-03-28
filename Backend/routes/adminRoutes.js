const express = require('express')
const {
  deleteUser,
  getAdminDashboard,
  getAllUsers,
  getUserById,
  resetUserStatus,
  reviewUser,
} = require('../controllers/adminController')
const { requireAdmin, requireAuth } = require('../middleware/auth')

const router = express.Router()

// All routes require auth + admin role
router.use(requireAuth, requireAdmin)

// Dashboard (approval queue + stats)
router.get('/dashboard', getAdminDashboard)

// User management
router.get('/users', getAllUsers)
router.get('/users/:userId', getUserById)
router.patch('/users/:userId/review', reviewUser)
router.patch('/users/:userId/reset-status', resetUserStatus)
router.delete('/users/:userId', deleteUser)

module.exports = router
