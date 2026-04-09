const express = require('express')
const router = express.Router()
// ✅ Fixed: use requireAuth and attachUser instead of protect
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const { getEducatorStats, getEducatorStudents, submitCourse, getSubmittedCourses, deleteCourse } = require('../controllers/educatorController')

// ✅ All educator routes require authentication
router.use(requireAuth, attachUser)

router.get('/stats', getEducatorStats)
router.get('/students', getEducatorStudents)
router.post('/courses/submit', submitCourse)
router.get('/courses/submitted', getSubmittedCourses)
router.delete('/courses/:courseId', deleteCourse)

module.exports = router
