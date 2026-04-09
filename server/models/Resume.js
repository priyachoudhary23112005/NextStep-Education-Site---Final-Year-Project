const mongoose = require('mongoose')

const bulletSchema = new mongoose.Schema({
  text: { type: String, required: true },
}, { _id: false })

const experienceSchema = new mongoose.Schema({
  jobTitle: { type: String, default: '' },
  company: { type: String, default: '' },
  duration: { type: String, default: '' },
  description: { type: String, default: '' },
  bullets: [bulletSchema],
}, { _id: true })

const projectSchema = new mongoose.Schema({
  name: { type: String, default: '' },
  techStack: { type: String, default: '' },
  description: { type: String, default: '' },
  bullets: [bulletSchema],
}, { _id: true })

const educationSchema = new mongoose.Schema({
  degree: { type: String, default: '' },
  institution: { type: String, default: '' },
  year: { type: String, default: '' },
  grade: { type: String, default: '' },
}, { _id: true })

const resumeSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, default: 'My Resume' },
  template: { type: String, enum: ['modern', 'minimal', 'creative'], default: 'modern' },
  personalInfo: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    portfolio: { type: String, default: '' },
    summary: { type: String, default: '' },
  },
  skills: [{ type: String }],
  experience: [experienceSchema],
  education: [educationSchema],
  projects: [projectSchema],
  lastSaved: { type: Date, default: Date.now },
}, { timestamps: true })

module.exports = mongoose.model('Resume', resumeSchema)
