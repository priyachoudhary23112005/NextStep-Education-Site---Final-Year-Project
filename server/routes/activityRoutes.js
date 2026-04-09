const express = require('express')
const router = express.Router()
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const Activity = require('../models/Activity')

// ✅ Get recent activities for the logged-in user
router.get('/', requireAuth, attachUser, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
    res.json(activities)
  } catch (err) {
    console.error('Get activities error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ✅ Log a new activity (internal use — also exposed so frontend can log study actions)
router.post('/log', requireAuth, attachUser, async (req, res) => {
  try {
    const { type, title, description, icon, metadata } = req.body
    if (!type || !title) {
      return res.status(400).json({ error: 'type and title are required' })
    }
    const activity = await Activity.create({
      userId: req.userId,
      type,
      title,
      description: description || '',
      icon: icon || getDefaultIcon(type),
      metadata: metadata || {}
    })
    res.json(activity)
  } catch (err) {
    console.error('Log activity error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

function getDefaultIcon(type) {
  const icons = {
    enrollment: '📚',
    quiz: '🧠',
    course_complete: '🏆',
    payment: '💳',
    login: '👋',
    study: '📖',
    progress: '✅',
    course_submitted: '📤',
    course_approved: '✅',
    course_rejected: '❌',
    user_banned: '🚫',
    user_unbanned: '🔓',
    role_changed: '🔄',
    announcement_sent: '📢'
  }
  return icons[type] || '📌'
}

module.exports = router
