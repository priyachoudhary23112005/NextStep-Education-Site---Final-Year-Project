const mongoose = require('mongoose')

const paymentSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userEmail: { type: String, default: '' },
  courseId: { type: String, required: true },
  courseTitle: { type: String, required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'inr' },
  stripeSessionId: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'completed', 'refunded'], default: 'completed' },
  paidAt: { type: Date, default: Date.now },
}, { timestamps: true })

module.exports = mongoose.model('Payment', paymentSchema)