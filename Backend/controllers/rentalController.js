const Rental = require('../models/Rental')
const Booking = require('../models/Booking')
const fs = require('fs')
const path = require('path')

/* ─────────────────────────────────────────────
   GET /api/rentals
   Query: ?search=&category=&page=1&limit=12
   Returns all active listings NOT owned by the requester
─────────────────────────────────────────────── */
async function listRentals(req, res) {
  try {
    const { search, category, page = 1, limit = 12 } = req.query
    // Show all status:active listings regardless of isAvailable flag
    // (isAvailable is an owner-side toggle for display purposes; status controls actual availability)
    const filter = { status: 'active' }

    // Exclude own listings from Home feed and enforce domain isolation
    if (req.user) {
      filter.owner = { $ne: req.user._id }
      if (req.user.campusDomain) {
        filter.campusDomain = req.user.campusDomain
      }
    }

    if (category && category !== 'All') filter.category = category
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ]
    }

    const skip = (Number(page) - 1) * Number(limit)
    const [rentals, total] = await Promise.all([
      Rental.find(filter)
        .populate('owner', 'name campusDomain email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Rental.countDocuments(filter),
    ])

    return res.json({ rentals, total, page: Number(page), pages: Math.ceil(total / Number(limit)) })
  } catch (err) {
    return res.status(500).json({ message: 'Unable to load rentals.' })
  }
}

/* ─────────────────────────────────────────────
   GET /api/rentals/mine
─────────────────────────────────────────────── */
async function myRentals(req, res) {
  try {
    const rentals = await Rental.find({ owner: req.user._id }).sort({ createdAt: -1 })
    return res.json({ rentals })
  } catch {
    return res.status(500).json({ message: 'Unable to load your listings.' })
  }
}

/* ─────────────────────────────────────────────
   POST /api/rentals
   multipart/form-data: title, description, category, pricePerDay + photos[]
─────────────────────────────────────────────── */
async function createRental(req, res) {
  try {
    const { title, description, category, pricePerDay } = req.body
    if (!title || !pricePerDay) {
      return res.status(400).json({ message: 'Title and price are required.' })
    }

    const photos = (req.files || []).map(f => f.filename)

    const rental = await Rental.create({
      title: String(title).trim(),
      description: String(description || '').trim(),
      category: category || 'Other',
      pricePerDay: Number(pricePerDay),
      campusDomain: req.user.campusDomain,
      photos,
      owner: req.user._id,
    })

    return res.status(201).json({ rental })
  } catch (err) {
    return res.status(500).json({ message: 'Unable to create listing.' })
  }
}

/* ─────────────────────────────────────────────
   GET /api/rentals/:id
─────────────────────────────────────────────── */
async function getRental(req, res) {
  try {
    const rental = await Rental.findById(req.params.id).populate('owner', 'name campusDomain email')
    if (!rental) return res.status(404).json({ message: 'Listing not found.' })
    return res.json({ rental })
  } catch {
    return res.status(500).json({ message: 'Unable to load listing.' })
  }
}

/* ─────────────────────────────────────────────
   PATCH /api/rentals/:id
─────────────────────────────────────────────── */
async function updateRental(req, res) {
  try {
    const rental = await Rental.findById(req.params.id)
    if (!rental) return res.status(404).json({ message: 'Listing not found.' })
    if (!rental.owner.equals(req.user._id)) return res.status(403).json({ message: 'Not your listing.' })

    const allowed = ['title', 'description', 'category', 'pricePerDay', 'isAvailable', 'status']
    allowed.forEach(k => { if (req.body[k] !== undefined) rental[k] = req.body[k] })

    if (req.files?.length) rental.photos = [...rental.photos, ...(req.files.map(f => f.filename))]

    await rental.save()
    return res.json({ rental })
  } catch {
    return res.status(500).json({ message: 'Unable to update listing.' })
  }
}

/* ─────────────────────────────────────────────
   DELETE /api/rentals/:id
─────────────────────────────────────────────── */
async function deleteRental(req, res) {
  try {
    const rental = await Rental.findById(req.params.id)
    if (!rental) return res.status(404).json({ message: 'Listing not found.' })
    if (!rental.owner.equals(req.user._id)) return res.status(403).json({ message: 'Not your listing.' })

    // Remove uploaded photo files
    rental.photos.forEach(filename => {
      const fp = path.join(__dirname, '..', 'uploads', filename)
      if (fs.existsSync(fp)) fs.unlinkSync(fp)
    })

    await Rental.deleteOne({ _id: rental._id })
    return res.json({ message: 'Listing deleted.' })
  } catch {
    return res.status(500).json({ message: 'Unable to delete listing.' })
  }
}

module.exports = { listRentals, myRentals, createRental, getRental, updateRental, deleteRental }
