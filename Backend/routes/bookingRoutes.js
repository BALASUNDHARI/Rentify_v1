const express = require('express')
const { createBooking, myBookings, updateBookingStatus } = require('../controllers/bookingController')
const { requireAuth, requireVerifiedUser } = require('../middleware/auth')

const router = express.Router()

router.use(requireAuth, requireVerifiedUser)

router.post('/', createBooking)
router.get('/mine', myBookings)
router.patch('/:id/status', updateBookingStatus)

module.exports = router
