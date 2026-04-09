const express = require('express')
const router = express.Router()
const { getEnrollments, enrollFree, updateProgress, getEnrollmentByCourse } = require('../controllers/enrollmentController')
const { requireAuth, attachUser } = require('../middleware/authMiddleware')

router.get('/', requireAuth,attachUser, getEnrollments)
router.get('/all', requireAuth,attachUser, async (req, res) => {
  try {
    const Enrollment = require('../models/Enrollment')
    const enrollments = await Enrollment.find().sort({ createdAt: -1 }).limit(200)
    res.json(enrollments)
  } catch (err) { res.status(500).json({ message: err.message }) }
})
router.post('/free', requireAuth, attachUser, enrollFree)
router.post('/progress', requireAuth, attachUser, updateProgress)
router.get('/:courseId', requireAuth, attachUser, getEnrollmentByCourse)

module.exports = router