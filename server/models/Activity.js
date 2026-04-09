const mongoose = require('mongoose')

const activitySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: '📌'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, { timestamps: true })

// Index for efficient user-based queries sorted by date
activitySchema.index({ userId: 1, createdAt: -1 })

module.exports = mongoose.model('Activity', activitySchema)
