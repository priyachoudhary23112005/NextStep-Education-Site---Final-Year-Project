const mongoose = require('mongoose')

const enrollmentSchema = new mongoose.Schema({
  // ✅ userId can be ObjectId (from User._id)
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // ✅ clerkId stored separately for quick lookup
  clerkId: { type: String, required: true },

  // ✅ courseId stored as Mixed to support both numeric (legacy) and ObjectId (new)
  courseId: { type: String, required: true },

  enrolledAt: { type: Date, default: Date.now },
  paymentId: { type: String, default: '' },
  amountPaid: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ['free', 'paid', 'pending'], default: 'free' },

  // ✅ Simple progress fields used by StudentDashboard
  progress: { type: Number, default: 0 },
  completedLectures: [{ type: String }],

  certificateIssued: { type: Boolean, default: false },
  certificateIssuedAt: { type: Date, default: null },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date, default: null },

  // ✅ Course title cache to avoid joins
  courseTitle: { type: String, default: '' },

}, { timestamps: true })

// ✅ Index for fast lookup by user
enrollmentSchema.index({ userId: 1, courseId: 1 })
enrollmentSchema.index({ clerkId: 1 })

module.exports = mongoose.model('Enrollment', enrollmentSchema)
