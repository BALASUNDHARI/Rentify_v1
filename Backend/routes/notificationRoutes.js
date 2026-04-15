const express = require('express')
const { getNotifications, markAllRead } = require('../controllers/notificationController')
const { requireAuth } = require('../middleware/auth')

const router = express.Router()

router.use(requireAuth)

router.get('/', getNotifications)
router.patch('/read-all', markAllRead)

module.exports = router
