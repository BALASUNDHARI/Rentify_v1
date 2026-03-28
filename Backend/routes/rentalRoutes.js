const express = require('express')
const { listRentals, myRentals, createRental, getRental, updateRental, deleteRental } = require('../controllers/rentalController')
const { requireAuth, requireVerifiedUser } = require('../middleware/auth')
const { upload } = require('../middleware/upload')

const router = express.Router()

// Public: list rentals (auth optional for exclusion of own listings)
router.get('/', requireAuth, listRentals)

// Must be verified campus user for all mutations
router.get('/mine', requireAuth, requireVerifiedUser, myRentals)
router.post('/', requireAuth, requireVerifiedUser, upload.array('photos', 5), createRental)
router.get('/:id', requireAuth, getRental)
router.patch('/:id', requireAuth, requireVerifiedUser, upload.array('photos', 5), updateRental)
router.delete('/:id', requireAuth, requireVerifiedUser, deleteRental)

module.exports = router
