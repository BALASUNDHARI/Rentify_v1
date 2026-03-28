/**
 * Rentify – Rental Test Data Seed
 * Run: node Backend/seed/seedRentals.js
 *
 * Logs in as 2 verified test users and POSTs 5 rentals each via the live API.
 * Backend must be running on port 5000.
 */
const axios = require('axios').default
const FormData = require('form-data')
const path = require('path')
const fs = require('fs')

const BASE = 'http://localhost:5000/api'
const PASSWORD = 'Test@12345'

// 2 verified test users (created by seedTestUsers.js)
const USERS = [
  { email: 'rohan.kumar@vit.ac.in' },
  { email: 'ananya.singh@iitm.ac.in' },
]

const RENTALS_PER_USER = [
  [
    { title: 'DSLR Camera Kit', description: 'Canon EOS 1500D with 18-55mm lens, bag, and extra battery. Perfect for assignments.', category: 'Photography', pricePerDay: 150 },
    { title: 'Acoustic Guitar', description: 'Fender CD-60S, good condition, great for learning and jam sessions.', category: 'Other', pricePerDay: 80 },
    { title: 'Graphic Design Laptop', description: 'Dell XPS 15, i7, 16GB RAM, 4K display — ideal for design and video editing.', category: 'Computing', pricePerDay: 300 },
    { title: 'Badminton Set', description: 'Two rackets, shuttlecocks, and carry bag. Suitable for campus courts.', category: 'Sports', pricePerDay: 40 },
    { title: 'Mini Projector', description: 'Portable 1080p projector with HDMI. Great for presentations and movie nights.', category: 'Electronics', pricePerDay: 200 },
  ],
  [
    { title: 'Engineering Drawing Kit', description: 'Full set: drawing board, T-square, compass, scales, and stencils.', category: 'Other', pricePerDay: 50 },
    { title: 'MacBook Pro 13"', description: 'M1 chip, 8GB RAM, 256GB SSD — available for weekly rentals.', category: 'Computing', pricePerDay: 350 },
    { title: 'Digital Weighing Scale', description: 'Lab-grade precision scale, 0.01g accuracy up to 500g.', category: 'Electronics', pricePerDay: 30 },
    { title: 'Football & Cones Set', description: 'Size 5 football + 10 training cones. Perfect for campus leagues.', category: 'Sports', pricePerDay: 35 },
    { title: 'Wireless Presentation Clicker', description: 'Logitech R400 with laser pointer, ideal for seminars and viva.', category: 'Electronics', pricePerDay: 25 },
  ],
]

async function seed() {
  console.log('🚀  Seeding rental listings via API…\n')
  let seeded = 0

  for (let i = 0; i < USERS.length; i++) {
    const { email } = USERS[i]
    console.log(`🔑  Logging in as ${email}…`)
    let token
    try {
      const res = await axios.post(`${BASE}/auth/login`, { email, password: PASSWORD })
      token = res.data.token
      console.log(`   ✅  Logged in.\n`)
    } catch (err) {
      console.error(`   ❌  Login failed for ${email}: ${err.response?.data?.message || err.message}`)
      continue
    }

    const headers = { Authorization: `Bearer ${token}` }
    const rentals = RENTALS_PER_USER[i]

    for (const rental of rentals) {
      try {
        await axios.post(`${BASE}/rentals`, rental, { headers })
        console.log(`   ✅  Created: ${rental.title}`)
        seeded++
      } catch (err) {
        console.error(`   ❌  Failed: ${rental.title} — ${err.response?.data?.message || err.message}`)
      }
    }
    console.log()
  }

  console.log(`────────────────────────────────────────`)
  console.log(`📦  Done — ${seeded} rentals seeded.`)
  console.log(`   Home tab should now show listings for any other campus user.`)
  console.log(`────────────────────────────────────────\n`)
}

seed().catch(err => {
  console.error('❌  Seed failed:', err.message)
  process.exit(1)
})
