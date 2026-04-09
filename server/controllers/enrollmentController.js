const Enrollment = require('../models/Enrollment')
const Course = require('../models/Course')
const Activity = require('../models/Activity')


// ✅ Get all enrollments for the logged-in user
// Returns enrollments with courseTitle populated for the dashboard
const getEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.dbUser._id })

    // ✅ Enrich each enrollment with the course title if missing
    const enriched = await Promise.all(
      enrollments.map(async (e) => {
        const obj = e.toObject()

        // If courseTitle is already stored, use it
        if (obj.courseTitle && obj.courseTitle.length > 3) {
          return obj
        }

        // Try to find the course to get its title
        try {
          let course = null

          // Try MongoDB ObjectId first
          if (obj.courseId && obj.courseId.toString().length === 24) {
            course = await Course.findById(obj.courseId).select('title')
          }

          // Fallback: try legacy numeric id
          if (!course) {
            course = await Course.findOne({ legacyId: Number(obj.courseId) }).select('title')
          }

          if (course) {
            obj.courseTitle = course.title
          }
        } catch (err) {
          // Non-critical — just leave courseTitle as is
        }

        return obj
      })
    )

    res.json(enriched)
  } catch (err) {
    console.error('Get enrollments error:', err.message)
    res.status(500).json({ message: err.message })
  }
}

// ✅ Enroll in a free course
const enrollFree = async (req, res) => {
  try {
    const { courseId, courseTitle } = req.body

    if (!courseId) {
      return res.status(400).json({ message: 'courseId is required' })
    }

    // ✅ Check if already enrolled using both userId and courseId
    const existing = await Enrollment.findOne({
      userId: req.dbUser._id,
      courseId: String(courseId),
    })

    if (existing) {
      return res.json(existing)
    }

    // ✅ Get course title if not provided
    let title = courseTitle
    if (!title) {
      try {
        const course = await Course.findById(courseId).select('title') ||
                        await Course.findOne({ legacyId: Number(courseId) }).select('title')
        title = course?.title || `Course`
      } catch {
        title = `Course`
      }
    }

    const enrollment = await Enrollment.create({
      userId: req.dbUser._id,
      clerkId: req.dbUser.clerkId,
      courseId: String(courseId),
      courseTitle: title,
      paymentStatus: 'free',
      amountPaid: 0,
      progress: 0,
      completedLectures: [],
    })

    // ✅ Log enrollment activity for dashboard
    try {
      // 1. Log for Student
      await Activity.create({
        userId: req.dbUser.clerkId,
        type: 'enrollment',
        title: `Enrolled in "${title}"`,
        description: `Started learning ${title}`,
        icon: '📚',
        metadata: { courseId: String(courseId), courseTitle: title }
      })

      // 2. Log for Instructor (so it shows in Educator Dashboard)
      const course = await Course.findById(courseId)
      if (course && course.instructorId) {
        await Activity.create({
          userId: course.instructorId,
          type: 'student_enrolled',
          title: `New Student: ${req.dbUser.fullName || 'A user'}`,
          description: `Joined your course: "${title}"`,
          icon: '💎',
          metadata: { courseId: String(courseId), studentName: req.dbUser.fullName }
        })
      }
    } catch (actErr) {
      console.error('Activity log error (non-critical):', actErr.message)
    }

    res.json(enrollment)
  } catch (err) {
    console.error('Enroll free error:', err.message)
    res.status(500).json({ message: err.message })
  }
}


// ✅ Update lecture progress — toggle completed/incomplete
const updateProgress = async (req, res) => {
  try {
    const { courseId, lectureTitle, totalLectures } = req.body

    if (!courseId || !lectureTitle || !totalLectures) {
      return res.status(400).json({ message: 'courseId, lectureTitle, and totalLectures are required' })
    }

    // ✅ Find enrollment — try both string and number courseId
    let enrollment = await Enrollment.findOne({
      userId: req.dbUser._id,
      courseId: String(courseId),
    })

    if (!enrollment) {
      return res.status(404).json({ message: 'Enrollment not found. Please enroll first.' })
    }

    if (!enrollment.completedLectures) {
      enrollment.completedLectures = []
    }

    // ✅ Toggle lecture completion
    const idx = enrollment.completedLectures.indexOf(lectureTitle)
    if (idx > -1) {
      enrollment.completedLectures.splice(idx, 1)
    } else {
      enrollment.completedLectures.push(lectureTitle)
    }

    // ✅ Recalculate progress percentage
    enrollment.progress = Math.round(
      (enrollment.completedLectures.length / totalLectures) * 100
    )

    // ✅ Mark as completed if 100%
    if (enrollment.progress === 100) {
      enrollment.certificateIssued = true
      enrollment.completed = true
      enrollment.completedAt = new Date()
      await Activity.create({ userId: req.dbUser.clerkId || req.userId, type: 'course_complete', title: `Completed "${enrollment.courseTitle}"`, icon: '🏆' }).catch(() => {})
      
      // instructor activity
      try {
        const course = await Course.findById(courseId)
        if (course && course.instructorId) {
          await Activity.create({ userId: course.instructorId, type: 'course_complete', title: `Course Completion!`, description: `${req.dbUser.fullName || 'A student'} finished your course: "${enrollment.courseTitle}"`, icon: '🏆' }).catch(() => {})
        }
      } catch (actErr) { console.error('Instructor progress log error:', actErr.message) }

    } else {
      await Activity.create({ userId: req.dbUser.clerkId || req.userId, type: 'progress', title: `Studied "${enrollment.courseTitle}"`, icon: '✅' }).catch(() => {})
    }

    await enrollment.save()
    res.json(enrollment)
  } catch (err) {
    console.error('Update progress error:', err.message)
    res.status(500).json({ message: err.message })
  }
}

// ✅ Get enrollment for a specific course
const getEnrollmentByCourse = async (req, res) => {
  try {
    const { courseId } = req.params

    const enrollment = await Enrollment.findOne({
      userId: req.dbUser._id,
      courseId: String(courseId),
    })

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course' })
    }

    res.json(enrollment)
  } catch (err) {
    console.error('Get enrollment by course error:', err.message)
    res.status(500).json({ message: err.message })
  }
}

module.exports = {
  getEnrollments,
  enrollFree,
  updateProgress,
  getEnrollmentByCourse,
}
