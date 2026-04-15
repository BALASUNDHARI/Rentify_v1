const Message = require('../models/Message')
const Booking = require('../models/Booking')
const { createNotification } = require('./notificationController')

async function getMessages(req, res) {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    const isOwner = booking.owner.equals(req.user._id)
    const isRenter = booking.renter.equals(req.user._id)
    if (!isOwner && !isRenter) return res.status(403).json({ message: 'Access denied' })

    const messages = await Message.find({ booking: booking._id }).sort({ createdAt: 1 })
    
    // Anonymize the sender
    const anonymizedMessages = messages.map(msg => {
      const isMine = msg.sender.equals(req.user._id)
      const senderRole = msg.sender.equals(booking.owner) ? 'Owner' : 'Renter'
      return {
        _id: msg._id,
        text: msg.text,
        isMine,
        senderRole,
        createdAt: msg.createdAt
      }
    })

    return res.json({ messages: anonymizedMessages })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load messages' })
  }
}

async function sendMessage(req, res) {
  try {
    const { text } = req.body
    if (!text || !String(text).trim()) return res.status(400).json({ message: 'Message text is required' })

    const booking = await Booking.findById(req.params.id).populate('rental', 'title')
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    const isOwner = booking.owner.equals(req.user._id)
    const isRenter = booking.renter.equals(req.user._id)
    if (!isOwner && !isRenter) return res.status(403).json({ message: 'Access denied' })

    const message = await Message.create({
      booking: booking._id,
      sender: req.user._id,
      text: String(text).trim()
    })

    // Fire unread notification to the other party
    createNotification({
      recipient: isOwner ? booking.renter : booking.owner,
      type: 'chat_message',
      message: `New message regarding ${booking.rental?.title || 'your rental'}`,
      link: `/dashboard?chat=${booking._id}`
    })

    return res.status(201).json({ 
      message: {
        _id: message._id,
        text: message.text,
        isMine: true,
        senderRole: isOwner ? 'Owner' : 'Renter',
        createdAt: message.createdAt
      }
    })
  } catch (error) {
    return res.status(500).json({ message: 'Failed to send message' })
  }
}

module.exports = { getMessages, sendMessage }
