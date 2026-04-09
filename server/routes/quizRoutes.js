const express = require('express')
const router = express.Router()
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const QuizResult = require('../models/QuizResult')
const Activity = require('../models/Activity')
const axios = require('axios')

const FASTAPI_URL = 'http://localhost:8000'

// ✅ Generate 5 quiz questions using FastAPI Microservice
router.post('/generate', async (req, res) => {
  const { category, difficulty = 'mixed' } = req.body
  
  try {
    const response = await axios.post(`${FASTAPI_URL}/generate-quiz`, { category, difficulty })
    return res.json(response.data)
  } catch (err) {
    console.error('Quiz generate error (FastAPI):', err.message)
    return res.status(500).json({ error: 'AI Microservice is unreachable. Please ensure Python server is running on port 8000.' })
  }
})

// ✅ Quiz Study page — generate study material via FastAPI Microservice
router.post('/study', async (req, res) => {
  const { question, topic, category } = req.body
  if (!question && !topic) return res.status(400).json({ error: 'Question or Topic required' })
  
  try {
    const response = await axios.post(`${FASTAPI_URL}/quiz-study`, { question, topic, category })
    return res.json(response.data)
  } catch (err) {
    console.error('Quiz study error (FastAPI):', err.message)
    return res.status(500).json({ error: 'AI Microservice is unreachable. Please ensure Python server is running on port 8000.' })
  }
})

// ✅ Submit quiz result — saves to MongoDB
router.post('/submit', requireAuth, attachUser, async (req, res) => {
  try {
    const { category, score, total, questions, timeTaken } = req.body
    const percentage = Math.round((score / total) * 100)

    let badge = ''
    if (percentage === 100) badge = '🏆 Perfect Score'
    else if (percentage >= 80) badge = '⭐ Expert'
    else if (percentage >= 60) badge = '💪 Proficient'
    else if (percentage >= 40) badge = '📚 Learning'
    else badge = '🌱 Beginner'

    const result = await QuizResult.create({
      userId: req.userId,
      category,
      score,
      total,
      percentage,
      questions,
      timeTaken,
      badge,
    })

    // ✅ Log activity for dashboard display
    try {
      await Activity.create({
        userId: req.userId,
        type: 'quiz',
        title: `Completed ${category} Quiz`,
        description: `Scored ${score}/${total} (${percentage}%) — ${badge}`,
        icon: '🧠',
        metadata: { category, score, total, percentage, badge }
      })
    } catch (actErr) {
      console.error('Activity log error (non-critical):', actErr.message)
    }

    res.json(result)
  } catch (err) {
    console.error('Quiz submit error:', err.message)
    res.status(500).json({ error: err.message })
  }
})


// ✅ Get quiz history for logged in user
router.get('/history', requireAuth, attachUser, async (req, res) => {
  try {
    const results = await QuizResult.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json(results)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Leaderboard per category
router.get('/leaderboard/:category', async (req, res) => {
  try {
    const results = await QuizResult.aggregate([
      { $match: { category: req.params.category } },
      { $sort: { percentage: -1, timeTaken: 1 } },
      { $limit: 10 },
    ])
    res.json(results)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
