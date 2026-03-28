const mongoose = require('mongoose')

const bookingSchema = new mongoose.Schema(
  {
    rental: { type: mongoose.Schema.Types.ObjectId, ref: 'Rental', required: true },
    renter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    fromDate: { type: Date, required: true },
    toDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'active', 'returned', 'cancelled'],
      default: 'pending',
    },
    message: { type: String, default: '', trim: true },
    ownerNote: { type: String, default: '', trim: true },
  },
  { timestamps: true }
)

module.exports = mongoose.model('Booking', bookingSchema)
