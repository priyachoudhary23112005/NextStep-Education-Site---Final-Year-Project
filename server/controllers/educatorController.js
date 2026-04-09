const Enrollment = require('../models/Enrollment')
const Payment = require('../models/Payment')
const Course = require('../models/Course')
const Activity = require('../models/Activity')

// ✅ Get educator stats — uses real MongoDB data, no client import
const getEducatorStats = async (req, res) => {
  try {
    const educatorId = req.userId  // clerkId from auth middleware

    // Find courses submitted by this educator
    const educatorCourses = await Course.find({ instructorId: educatorId })
    const educatorCourseIds = educatorCourses.map(c => String(c._id))

    const enrollments = await Enrollment.find({
      courseId: { $in: educatorCourseIds }
    })

    const payments = await Payment.find({
      courseId: { $in: educatorCourseIds },
      status: 'completed'
    })

    const totalStudents = enrollments.length
    const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0)

    const courseStats = educatorCourseIds.map(id => {
      const courseEnrollments = enrollments.filter(e => String(e.courseId) === String(id))
      const coursePayments = payments.filter(p => String(p.courseId) === String(id))
      const courseRevenue = coursePayments.reduce((s, p) => s + (p.amount || 0), 0)
      return {
        courseId: id,
        students: courseEnrollments.length,
        revenue: courseRevenue,
        completed: courseEnrollments.filter(e => e.progress === 100).length,
      }
    })

    const monthlyRevenue = await Payment.aggregate([
      { 
        $match: { 
          status: 'completed',
          courseId: { $in: educatorCourseIds }
        } 
      },
      {
        $group: {
          _id: { month: { $month: '$paidAt' }, year: { $year: '$paidAt' } },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ])

    res.json({
      totalStudents,
      totalRevenue,
      courseStats,
      monthlyRevenue,
      totalCourses: educatorCourses.length
    })
  } catch (err) {
    console.error('Educator stats error:', err.message)
    res.status(500).json({ error: err.message })
  }
}

// ✅ Get students enrolled in educator's courses
const getEducatorStudents = async (req, res) => {
  try {
    const educatorId = req.userId

    const educatorCourses = await Course.find({ instructorId: educatorId })
    const educatorCourseIds = educatorCourses.map(c => String(c._id))

    const enrollments = await Enrollment.find({
      courseId: { $in: educatorCourseIds }
    }).sort({ createdAt: -1 }).limit(50)

    // Enrich with course title
    const enriched = enrollments.map(e => {
      const course = educatorCourses.find(c => String(c._id) === String(e.courseId))
      return {
        ...e.toObject(),
        courseTitle: course ? course.title : `Course`,
        enrolledAt: e.createdAt,
        completed: e.progress === 100,
      }
    })

    res.json(enriched)
  } catch (err) {
    console.error('Educator students error:', err.message)
    res.status(500).json({ error: err.message })
  }
}

// ✅ Submit new course for admin review
const submitCourse = async (req, res) => {
  try {
    const { title, category, level, price, description, youtubeId, totalHours, totalLectures } = req.body

    if (!title || !category || !level) {
      return res.status(400).json({ error: 'Title, category and level are required' })
    }

    const course = await Course.create({
      title,
      category,
      level,
      duration: totalHours > 15 ? 'Long' : totalHours > 5 ? 'Medium' : 'Short',
      price: Number(price) || 0,
      originalPrice: Math.round(Number(price) * 2) || 0,
      description,
      youtubeId: youtubeId || '',
      totalHours: Number(totalHours) || 0,
      totalLectures: Number(totalLectures) || 0,
      instructor: req.dbUser?.fullName || 'Educator',
      instructorId: req.userId,
      status: 'pending',
      tags: ['paid'],
      thumbnail: 'from-blue-500 to-indigo-500',
      badge: 'New',
      rating: 0,
      students: 0,
      language: 'English',
    })

    await Activity.create({ userId: req.userId, type: 'course_submitted', title: `Submitted course: ${title}` }).catch(console.error)

    res.status(201).json(course)
  } catch (err) {
    console.error('Submit course error:', err.message)
    res.status(500).json({ error: err.message })
  }
}

const getSubmittedCourses = async (req, res) => {
  try {
    console.log('🔍 FETCHING SUBMITTED COURSES FOR:', req.userId)
    const courses = await Course.find({ instructorId: req.userId }).sort({ createdAt: -1 })
    console.log(`✅ FOUND ${courses.length} COURSES`)
    res.json(courses)
  } catch (err) {
    console.error('Get submitted courses error:', err.message)
    res.status(500).json({ error: err.message })
  }
}

// ✅ Delete course
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params
    const course = await Course.findOne({ _id: courseId, instructorId: req.userId })
    if (!course) return res.status(404).json({ error: 'Course not found or unauthorized' })

    await Course.findByIdAndDelete(courseId)
    await Activity.create({ userId: req.userId, type: 'course_deleted', title: `Deleted course: ${course.title}` }).catch(console.error)

    res.json({ message: 'Course deleted successfully' })
  } catch (err) {
    console.error('Delete course error:', err.message)
    res.status(500).json({ error: err.message })
  }
}

module.exports = { getEducatorStats, getEducatorStudents, submitCourse, getSubmittedCourses, deleteCourse }
