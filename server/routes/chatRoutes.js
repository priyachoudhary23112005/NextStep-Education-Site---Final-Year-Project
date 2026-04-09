const express = require('express')
const router = express.Router()
const axios = require('axios')

const FASTAPI_URL = 'http://localhost:8000'

// ✅ ChatBot route — FastAPI Bridge
router.post('/', async (req, res) => {
  try {
    const { messages = [], systemPrompt = '' } = req.body

    const groqMessages = []
    if (systemPrompt) {
      groqMessages.push({ role: 'system', content: systemPrompt })
    }
    messages.forEach(m => {
      if (m.role === 'user' || m.role === 'assistant') {
        groqMessages.push({ role: m.role, content: m.content })
      }
    })

    if (groqMessages.length === 0) {
      return res.status(400).json({ error: 'No messages provided' })
    }

    try {
      const response = await axios.post(`${FASTAPI_URL}/chat`, { messages: groqMessages })
      return res.json({ reply: response.data.response })
    } catch (apiErr) {
      console.error('Chat FastAPI error:', apiErr.message)
      return res.status(500).json({ 
        error: 'AI Microservice unreachable', 
        reply: 'Sorry, the AI Microservice is currently unreachable. Please ensure the Python server is running on port 8000.' 
      })
    }
  } catch (err) {
    console.error('Chat error:', err.message)
    res.status(500).json({ reply: 'Sorry, I encountered an internal error. Please try again!' })
  }
})

module.exports = router
