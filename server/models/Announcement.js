const mongoose = require('mongoose')

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'warning', 'success', 'error'], default: 'info' },
  targetRole: { type: String, enum: ['all', 'student', 'educator'], default: 'all' },
  createdBy: { type: String },
}, { timestamps: true })

module.exports = mongoose.model('Announcement', announcementSchema)