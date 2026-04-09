const express = require('express')
const router = express.Router()
// ✅ Fixed: use requireAuth and attachUser instead of protect
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const { getAllResumes, getResume, createResume, saveResume, deleteResume } = require('../controllers/resumeController')

// ✅ All resume routes require authentication
router.use(requireAuth, attachUser)

router.get('/', getAllResumes)
router.post('/', createResume)
router.get('/:id', getResume)
router.put('/:id', saveResume)
router.delete('/:id', deleteResume)

module.exports = router
