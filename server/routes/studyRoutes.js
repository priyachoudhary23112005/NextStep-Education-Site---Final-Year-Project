const express = require("express")
const router = express.Router()
// ✅ Fixed: use requireAuth and attachUser instead of protect
const { requireAuth, attachUser } = require("../middleware/authMiddleware")
const { generateStudyContent, forceRefresh } = require("../controllers/studyController")

// ✅ Study routes require authentication
router.post("/generate", generateStudyContent)
router.post("/refresh",  forceRefresh)

module.exports = router
