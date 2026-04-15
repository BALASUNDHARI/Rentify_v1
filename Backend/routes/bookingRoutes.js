const express = require('express')
const { createBooking, myBookings, updateBookingStatus } = require('../controllers/bookingController')
const { getMessages, sendMessage } = require('../controllers/chatController')
const { requireAuth, requireVerifiedUser } = require('../middleware/auth')

const router = express.Router()

router.use(requireAuth, requireVerifiedUser)

router.post('/', createBooking)
router.get('/mine', myBookings)
router.patch('/:id/status', updateBookingStatus)

router.get('/:id/messages', getMessages)
router.post('/:id/messages', sendMessage)

module.exports = router
