const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  senderId: { type: String, required: true, index: true },
  receiverId: { type: String, required: true, index: true },
  senderName: { type: String, default: '' },
  senderAvatar: { type: String, default: '' },
  senderRole: { type: String, enum: ['student', 'educator', 'admin'], default: 'student' },
  message: { type: String, required: true },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', default: null },
  read: { type: Boolean, default: false },
}, { timestamps: true })

// Index for fast conversation lookups
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: -1 })

module.exports = mongoose.model('Message', messageSchema)
