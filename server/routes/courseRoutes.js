const express = require('express')
const router = express.Router()
const Course = require('../models/Course')
const Enrollment = require('../models/Enrollment')
const User = require('../models/User')
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const { adminOnly, educatorOnly } = require('../middleware/adminMiddleware')
const mongoose = require ('mongoose')

router.get('/', async (req, res) => {
  try {
    // Include published courses AND legacy courses that have no status field
    const courses = await Course.find({
      $or: [{ status: 'published' }, { status: { $exists: false } }, { status: null }]
    }).select('-reviews -curriculum -whatYouLearn -requirements')
    res.json({ courses })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/all-admin', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 })
    res.json({ courses })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    let course = null

    if (mongoose.Types.ObjectId.isValid(id)) {
      course = await Course.findById(id)
    }

    if (!course) {
      course = await Course.findOne({ legacyId: Number(id) })
    }

    if (!course) {
      return res.status(404).json({ message: 'Course not found' })
    }

    res.json({ course })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

router.post('/', requireAuth, attachUser, educatorOnly, async (req, res) => {
  try {
    const course = await Course.create({ ...req.body, instructorId: req.dbUser._id, instructor: req.dbUser.fullName, status: 'published' })
    res.json({ course })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.put('/:id', requireAuth, attachUser, educatorOnly, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true })
    res.json({ course })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/:id/status', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true })
    res.json({ course })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.delete('/:id', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id)
    res.json({ message: 'Course deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/:id/enroll', requireAuth, attachUser, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
    if (!course) return res.status(404).json({ error: 'Course not found' })
    const existing = await Enrollment.findOne({ userId: req.dbUser._id, courseId: course._id })
    if (existing) return res.json({ enrollment: existing, message: 'Already enrolled' })
    const enrollment = await Enrollment.create({
      userId: req.dbUser._id,
      clerkId: req.dbUser.clerkId,
      courseId: course._id,
      paymentStatus: course.price === 0 ? 'free' : 'paid',
      amountPaid: course.price,
    })
    await User.findByIdAndUpdate(req.dbUser._id, { $addToSet: { enrolledCourses: course._id } })
    await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1, students: 1 } })
    res.json({ enrollment })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/enrollments/my', requireAuth, attachUser, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.dbUser._id }).populate('courseId')
    res.json({ enrollments })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/enrollments/:enrollmentId/progress', requireAuth, attachUser, async (req, res) => {
  try {
    const { lectureId, chapterId, percentComplete } = req.body
    const enrollment = await Enrollment.findById(req.params.enrollmentId)
    if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' })
    if (lectureId) {
      enrollment.progress.completedLectures.addToSet(lectureId)
      enrollment.progress.lastWatchedLecture = lectureId
      enrollment.progress.lastWatchedAt = new Date()
    }
    if (chapterId) enrollment.progress.completedChapters.addToSet(chapterId)
    if (percentComplete !== undefined) {
      enrollment.progress.percentComplete = percentComplete
      if (percentComplete >= 100) {
        enrollment.isCompleted = true
        enrollment.completedAt = new Date()
        enrollment.certificateIssued = true
        enrollment.certificateIssuedAt = new Date()
      }
    }
    await enrollment.save()
    res.json({ enrollment })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/educator/my-courses', requireAuth, attachUser, educatorOnly, async (req, res) => {
  try {
    const courses = await Course.find({ instructorId: req.dbUser._id }).sort({ createdAt: -1 })
    const courseIds = courses.map(c => c._id)
    const enrollments = await Enrollment.find({ courseId: { $in: courseIds } })
    const revenue = enrollments.reduce((sum, e) => sum + (e.amountPaid || 0), 0)
    res.json({ courses, totalStudents: enrollments.length, totalRevenue: revenue })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router