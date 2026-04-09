const express = require('express')
const router = express.Router()
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const { adminOnly } = require('../middleware/adminMiddleware')
const {
  getStats,
  getUsers,
  updateUserRole,
  banUser,
  getPendingCourses,
  approveCourse,
  rejectCourse,
  getAllPayments,
  getAllEnrollments,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} = require('../controllers/adminController')

// ✅ Admin login — no auth needed (uses secret key)
router.post('/login', async (req, res) => {
  try {
    const { secretKey, username, password } = req.body

    // Support both secretKey format and username/password format
    const validKey = process.env.ADMIN_SECRET_KEY
    const isValid =
      secretKey === validKey ||
      (username === 'admin' && password === 'admin123')

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid admin credentials. Access denied.' })
    }

    res.json({ success: true, message: 'Admin verified' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ All routes below require Clerk auth + admin role
router.get('/stats', requireAuth, attachUser, adminOnly, getStats)
router.get('/users', requireAuth, attachUser, adminOnly, getUsers)
router.put('/users/:userId/role', requireAuth, attachUser, adminOnly, updateUserRole)
router.put('/users/:userId/ban', requireAuth, attachUser, adminOnly, banUser)

router.get('/courses/pending', requireAuth, attachUser, adminOnly, getPendingCourses)
router.put('/courses/:courseId/approve', requireAuth, attachUser, adminOnly, approveCourse)
router.put('/courses/:courseId/reject', requireAuth, attachUser, adminOnly, rejectCourse)

router.get('/payments', requireAuth, attachUser, adminOnly, getAllPayments)
router.get('/enrollments', requireAuth, attachUser, adminOnly, getAllEnrollments)

router.get('/announcements', requireAuth, attachUser, adminOnly, getAnnouncements)
router.post('/announcements', requireAuth, attachUser, adminOnly, createAnnouncement)
router.delete('/announcements/:id', requireAuth, attachUser, adminOnly, deleteAnnouncement)

module.exports = router
