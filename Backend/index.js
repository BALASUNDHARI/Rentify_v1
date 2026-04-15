require('dotenv').config()

const cors = require('cors')
const express = require('express')
const path = require('path')
const connectDB = require('./db/config')
const authRoutes = require('./routes/authRoutes')
const adminRoutes = require('./routes/adminRoutes')
const rentalRoutes = require('./routes/rentalRoutes')
const bookingRoutes = require('./routes/bookingRoutes')
const bootstrapAdmin = require('./seed/bootstrapAdmin')

const app = express()
const PORT = process.env.PORT || 5000

app.use(
  cors({
    origin: [
      process.env.CLIENT_URL || 'http://localhost:5173',
      'http://localhost:5173',
      'http://localhost:5174',
    ],
    credentials: false,
  })
)
app.use(express.json())

// Serve uploaded rental photos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'rentify-backend' })
})

app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/rentals', rentalRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/notifications', require('./routes/notificationRoutes'))

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' })
})

async function startServer() {
  try {
    await connectDB()
    await bootstrapAdmin()

    app.listen(PORT, () => {
      console.log(`Rentify backend running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start backend:', error.message)
    process.exit(1)
  }
}

startServer()
