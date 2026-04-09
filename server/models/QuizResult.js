const mongoose = require('mongoose')

const quizResultSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  category: { type: String, required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  percentage: { type: Number, required: true },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String,
    userAnswer: String,
    isCorrect: Boolean,
    explanation: String,
  }],
  timeTaken: { type: Number, default: 0 },
  badge: { type: String, default: '' },
}, { timestamps: true })

module.exports = mongoose.model('QuizResult', quizResultSchema)