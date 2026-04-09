const mongoose = require('mongoose')

const curriculumItemSchema = new mongoose.Schema({
  chapter: { type: String, required: true },
  lectures: { type: Number, default: 0 },
  duration: { type: String, default: '' },
  items: [{ type: String }],
})

const reviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  avatar: { type: String, default: '' },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, required: true },
  date: { type: String, default: '' },
}, { timestamps: true })

const courseSchema = new mongoose.Schema({
  legacyId: { type: Number, unique: true, sparse: true },
  title: { type: String, required: true },
  instructor: { type: String, required: true },
  instructorId: { type: String, default: '' },
  instructorBio: { type: String, default: '' },
  instructorAvatar: { type: String, default: '' },
  instructorCourses: { type: Number, default: 0 },
  instructorStudents: { type: Number, default: 0 },
  instructorRating: { type: Number, default: 0 },
  category: { type: String, required: true },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], required: true },
  duration: { type: String, enum: ['Short', 'Medium', 'Long'], required: true },
  totalHours: { type: Number, default: 0 },
  totalLectures: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  students: { type: Number, default: 0 },
  price: { type: Number, default: 0 },
  originalPrice: { type: Number, default: 0 },
  badge: { type: String, default: '' },
  tags: [{ type: String }],
  thumbnail: { type: String, default: '' },
  youtubeId: { type: String, default: '' },
  description: { type: String, default: '' },
  lastUpdated: { type: String, default: '' },
  language: { type: String, default: 'English' },
  whatYouLearn: [{ type: String }],
  requirements: [{ type: String }],
  curriculum: [curriculumItemSchema],
  reviews: [reviewSchema],
  status: { type: String, enum: ['published', 'pending', 'rejected', 'draft'], default: 'published' },
  enrollmentCount: { type: Number, default: 0 },
}, { timestamps: true })

module.exports = mongoose.model('Course', courseSchema)