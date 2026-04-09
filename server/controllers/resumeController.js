const Resume = require('../models/Resume')

const getAllResumes = async (req, res) => {
  try {
    const clerkId = req.userId
    if (!clerkId) {
       return res.status(401).json({ error: 'User not authenticated' })
    }
    const resumes = await Resume.find({ userId: clerkId }).sort({ updatedAt: -1 }).select('name template lastSaved createdAt updatedAt')
    res.json(resumes)
  } catch (err) {
    console.error('❌ Resume Fetch Error Detail:', err)
    res.status(500).json({ error: 'Failed to fetch resumes', details: err.message })
  }
}

const getResume = async (req, res) => {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, userId: req.userId })
    if (!resume) return res.status(404).json({ error: 'Resume not found' })
    res.json(resume)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

const createResume = async (req, res) => {
  try {
    const resume = await Resume.create({ userId: req.userId, name: req.body.name || 'My Resume' })
    res.status(201).json(resume)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

const saveResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { ...req.body, lastSaved: new Date() },
      { new: true, runValidators: true }
    )
    if (!resume) return res.status(404).json({ error: 'Resume not found' })
    res.json(resume)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

const deleteResume = async (req, res) => {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, userId: req.userId })
    if (!resume) return res.status(404).json({ error: 'Resume not found' })
    res.json({ message: 'Resume deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

module.exports = { getAllResumes, getResume, createResume, saveResume, deleteResume }
