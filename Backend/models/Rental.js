const mongoose = require('mongoose')

const rentalSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    category: {
      type: String,
      enum: ['Electronics', 'Photography', 'Computing', 'Sports', 'Books', 'Clothing', 'Furniture', 'Other'],
      default: 'Other',
    },
    pricePerDay: { type: Number, required: true, min: 0 },
    campusDomain: { type: String, default: '', trim: true },
    photos: [{ type: String }],   // filenames relative to /uploads
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isAvailable: { type: Boolean, default: true },
    status: { type: String, enum: ['active', 'rented', 'archived'], default: 'active' },
  },
  { timestamps: true }
)

rentalSchema.index({ title: 'text', description: 'text', category: 'text' })

module.exports = mongoose.model('Rental', rentalSchema)
