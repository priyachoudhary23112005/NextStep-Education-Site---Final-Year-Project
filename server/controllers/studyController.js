const axios = require('axios')
const StudyCache = require('../models/StudyCache')

const FASTAPI_URL = 'http://localhost:8000'

exports.generateStudyContent = async (req, res) => {
  try {
    const { skill } = req.body

    if (!skill || skill.trim().length < 2) {
      return res.status(400).json({ error: 'Skill name required' })
    }

    const skillKey = skill.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')

    // ── Cache check ────────────────────────────────────────────────────────
    let cached = await StudyCache.findOne({ skillKey })
    if (cached) {
      const isOutdated = !cached.data?.jobMarket?.summary || !cached.data?.quizPrep?.summary
      if (!isOutdated) {
        console.log(`✅ Cache hit: ${skill}`)
        return res.json({ ...cached.data, fromCache: true, cachedAt: cached.generatedAt })
      }
      console.log(`♻️ Outdated cache for ${skill} - Proceeding to regenerate via FastAPI...`)
    }

    console.log(`🔄 Generating fresh content for: ${skill} via FastAPI Microservice`)

    // ── Call FastAPI AI Service ────────────────────────────────────────────
    let parsedData = null
    try {
      const response = await axios.post(`${FASTAPI_URL}/generate-study`, { skill: skill.trim() })
      parsedData = response.data
    } catch (apiErr) {
      console.error('❌ FastAPI Error:', apiErr.message)
      
      // Fallback to cache if available
      if (cached) {
        console.log('♻️ FastAPI failed. Returning existing cache as fallback.')
        return res.json({ ...cached.data, fromCache: true, cachedAt: cached.generatedAt, isFallback: true })
      }
      return res.status(500).json({ error: 'AI Microservice is unreachable. Please ensure Python server is running on port 8000.' })
    }

    // ── Save/Update cache ──────────────────────────────────────────────────
    await StudyCache.findOneAndUpdate(
      { skillKey },
      { skillName: skill.trim(), data: parsedData, generatedAt: new Date() },
      { upsert: true, new: true }
    )
    console.log(`✅ Generated and cached: ${skill}`)

    return res.json({ ...parsedData, fromCache: false })

  } catch (err) {
    console.error('Study generate error:', err.message)
    return res.status(500).json({ error: err.message || 'Generation failed.' })
  }
}

exports.forceRefresh = async (req, res) => {
  try {
    const { skill } = req.body
    if (!skill) return res.status(400).json({ error: 'Skill required' })

    const skillKey = skill.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')
    await StudyCache.deleteOne({ skillKey })
    console.log(`🗑️ Cache cleared for: ${skill}`)

    return exports.generateStudyContent(req, res)
  } catch (err) {
    return res.status(500).json({ error: err.message })
  }
}
