const Booking = require('../models/Booking')
const Rental = require('../models/Rental')
const { sendBookingRequestEmail, sendBookingStatusEmail } = require('../utils/email')
const { createNotification } = require('./notificationController')

/* ─────────────────────────────────────────────
   POST /api/bookings
─────────────────────────────────────────────── */
async function createBooking(req, res) {
  try {
    const { rentalId, fromDate, toDate, message } = req.body
    if (!rentalId || !fromDate || !toDate) {
      return res.status(400).json({ message: 'Rental, fromDate and toDate are required.' })
    }

    const rental = await Rental.findById(rentalId)
    if (!rental || rental.status !== 'active') {
      return res.status(404).json({ message: 'Rental not found or not available.' })
    }
    if (rental.owner.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot book your own listing.' })
    }

    const booking = await Booking.create({
      rental: rental._id,
      renter: req.user._id,
      owner: rental.owner,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      message: String(message || '').trim(),
    })

    const populated = await booking.populate([
      { path: 'rental', select: 'title category photos pricePerDay' },
      { path: 'owner', select: 'name email' },
    ])
    
    // Notify owner about the new request via email
    await sendBookingRequestEmail(populated.owner, req.user, populated.rental, { fromDate, toDate }).catch(err => console.error(err))

    // Notify owner via in-app notification
    createNotification({
      recipient: populated.owner._id,
      type: 'booking_update',
      message: `${req.user.name} requested to rent "${populated.rental.title}".`,
      link: `/dashboard?chat=${booking._id}`
    })

    return res.status(201).json({ booking: populated })
  } catch {
    return res.status(500).json({ message: 'Unable to create booking request.' })
  }
}

/* ─────────────────────────────────────────────
   GET /api/bookings/mine
   Returns both sides: as renter and as owner
─────────────────────────────────────────────── */
async function myBookings(req, res) {
  try {
    const [asRenter, asOwner] = await Promise.all([
      Booking.find({ renter: req.user._id })
        .populate('rental', 'title category photos pricePerDay')
        .populate('owner', 'name email')
        .sort({ createdAt: -1 }),
      Booking.find({ owner: req.user._id })
        .populate('rental', 'title category photos pricePerDay')
        .populate('renter', 'name email')
        .sort({ createdAt: -1 }),
    ])
    return res.json({ asRenter, asOwner })
  } catch {
    return res.status(500).json({ message: 'Unable to load booking history.' })
  }
}

/* ─────────────────────────────────────────────
   PATCH /api/bookings/:id/status
   Owner can set: active | cancelled
   Renter can set: returned | cancelled
─────────────────────────────────────────────── */
async function updateBookingStatus(req, res) {
  try {
    const { status, ownerNote } = req.body
    const allowed = ['active', 'cancelled', 'returned']
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}.` })
    }

    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Booking not found.' })

    const isOwner = booking.owner.equals(req.user._id)
    const isRenter = booking.renter.equals(req.user._id)
    if (!isOwner && !isRenter) return res.status(403).json({ message: 'Not your booking.' })

    booking.status = status
    if (ownerNote !== undefined) booking.ownerNote = String(ownerNote).trim()
    await booking.save()

    // Update rental availability when booking becomes active/returned
    if (status === 'active') {
      await Rental.findByIdAndUpdate(booking.rental, { isAvailable: false, status: 'rented' })
    } else if (status === 'returned' || status === 'cancelled') {
      await Rental.findByIdAndUpdate(booking.rental, { isAvailable: true, status: 'active' })
    }

    // Fetch details to send notification email to renter
    const populatedBooking = await Booking.findById(booking._id)
      .populate('renter', 'name email')
      .populate('owner', 'name email')
      .populate('rental', 'title');
    
    await sendBookingStatusEmail(populatedBooking.renter, populatedBooking.owner, populatedBooking.rental, status).catch(err => console.error(err));

    // Notify via in-app
    createNotification({
      recipient: isOwner ? populatedBooking.renter._id : populatedBooking.owner._id,
      type: 'booking_update',
      message: isOwner
        ? `Your rental request for "${populatedBooking.rental.title}" is now ${status}.`
        : `The rental for "${populatedBooking.rental.title}" was marked as ${status} by the renter.`,
      link: `/dashboard?chat=${booking._id}`
    })

    return res.json({ booking })
  } catch {
    return res.status(500).json({ message: 'Unable to update booking status.' })
  }
}

module.exports = { createBooking, myBookings, updateBookingStatus }
