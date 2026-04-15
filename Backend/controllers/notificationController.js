const Notification = require('../models/Notification')

/* GET /api/notifications */
async function getNotifications(req, res) {
  try {
    const filter = req.user.role === 'admin' 
      ? { $or: [{ recipient: req.user._id }, { isAdminOnly: true }] }
      : { recipient: req.user._id, isAdminOnly: false };

    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(50)
    return res.json({ notifications })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to load notifications.' })
  }
}

/* PATCH /api/notifications/read-all */
async function markAllRead(req, res) {
  try {
    const filter = req.user.role === 'admin' 
      ? { $or: [{ recipient: req.user._id }, { isAdminOnly: true }] }
      : { recipient: req.user._id, isAdminOnly: false };
      
    await Notification.updateMany({ ...filter, read: false }, { read: true })
    return res.json({ message: 'All marked as read.' })
  } catch (error) {
    return res.status(500).json({ message: 'Unable to update notifications.' })
  }
}

/* POST /api/notifications (Internal helper, exported for other controllers to use) */
async function createNotification(data) {
  try {
    await Notification.create(data)
  } catch (err) {
    console.error('Failed to create notification:', err)
  }
}

module.exports = { getNotifications, markAllRead, createNotification }
