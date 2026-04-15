const mongoose = require('mongoose')

const notificationSchema = new mongoose.Schema({
  recipient: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    default: null // null implies a global admin notification
  },
  isAdminOnly: { type: Boolean, default: false },
  type: {
    type: String,
    enum: ['chat_message', 'admin_review', 'booking_update', 'system'],
    required: true
  },
  message: { type: String, required: true },
  link: { type: String, default: '' },
  read: { type: Boolean, default: false }
}, { timestamps: true })

module.exports = mongoose.model('Notification', notificationSchema)
