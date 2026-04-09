const express = require('express')
const router = express.Router()
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const Message = require('../models/Message')
const User = require('../models/User')
const Enrollment = require('../models/Enrollment')
const Course = require('../models/Course')

router.use(requireAuth, attachUser)

// GET /api/messages/conversations — list all conversations for current user
router.get('/conversations', async (req, res) => {
  try {
    const userId = req.userId

    // Find all unique conversation partners
    const sent = await Message.distinct('receiverId', { senderId: userId })
    const received = await Message.distinct('senderId', { receiverId: userId })
    const partnerIds = [...new Set([...sent, ...received])]

    const conversations = []
    for (const partnerId of partnerIds) {
      // Get last message
      const lastMsg = await Message.findOne({
        $or: [
          { senderId: userId, receiverId: partnerId },
          { senderId: partnerId, receiverId: userId },
        ]
      }).sort({ createdAt: -1 })

      // Get unread count
      const unread = await Message.countDocuments({
        senderId: partnerId,
        receiverId: userId,
        read: false,
      })

      // Get partner info
      const partner = await User.findOne({ clerkId: partnerId }).select('fullName imageUrl role clerkId')

      if (partner && lastMsg) {
        conversations.push({
          partnerId: partner.clerkId,
          partnerName: partner.fullName,
          partnerAvatar: partner.imageUrl,
          partnerRole: partner.role,
          lastMessage: lastMsg.message,
          lastMessageAt: lastMsg.createdAt,
          unread,
        })
      }
    }

    // Sort by most recent
    conversations.sort((a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt))
    res.json(conversations)
  } catch (err) {
    console.error('Conversations error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// GET /api/messages/contacts — get all available users to message
router.get('/contacts', async (req, res) => {
  try {
    const userId = req.userId

    // Find all users except the current user
    const users = await User.find({ clerkId: { $ne: userId } })
      .select('fullName imageUrl role clerkId')

    const result = users.map(e => ({
      id: e.clerkId,
      name: e.fullName,
      avatar: e.imageUrl,
      role: e.role,
      courses: [e.role.charAt(0).toUpperCase() + e.role.slice(1)]
    }))

    res.json(result)
  } catch (err) {
    console.error('Contacts list error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// GET /api/messages/:userId — get messages between current user and target user
router.get('/:userId', async (req, res) => {
  try {
    const myId = req.userId
    const otherId = req.params.userId

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: otherId },
        { senderId: otherId, receiverId: myId },
      ]
    }).sort({ createdAt: 1 }).limit(100)

    // Mark received messages as read
    await Message.updateMany(
      { senderId: otherId, receiverId: myId, read: false },
      { read: true }
    )

    res.json(messages)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/messages — send a message
router.post('/', async (req, res) => {
  try {
    const { receiverId, message, courseId } = req.body
    if (!receiverId || !message?.trim()) {
      return res.status(400).json({ error: 'receiverId and message required' })
    }

    const sender = await User.findOne({ clerkId: req.userId }).select('fullName imageUrl role')

    const msgData = {
      senderId: req.userId,
      receiverId,
      senderName: sender?.fullName || 'User',
      senderAvatar: sender?.imageUrl || '',
      senderRole: sender?.role || 'student',
      message: message.trim(),
    }
    if (courseId) msgData.courseId = courseId
    const msg = await Message.create(msgData)

    res.status(201).json(msg)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/messages/read/:userId — mark all messages from user as read
router.put('/read/:userId', async (req, res) => {
  try {
    await Message.updateMany(
      { senderId: req.params.userId, receiverId: req.userId, read: false },
      { read: true }
    )
    res.json({ success: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
