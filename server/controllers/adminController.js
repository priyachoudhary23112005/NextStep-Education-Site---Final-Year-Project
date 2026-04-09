const User = require('../models/User')
const Enrollment = require('../models/Enrollment')
const Payment = require('../models/Payment')
const Announcement = require('../models/Announcement')
const Activity = require('../models/Activity')
const Course = require('../models/Course')

const getStats = async (req, res) => {
  try {
    const [totalUsers, totalEnrollments, totalPayments, pendingCourses] = await Promise.all([
      User.countDocuments(),
      Enrollment.countDocuments(),
      Payment.countDocuments(),
      Course.countDocuments({ status: 'pending' }),
    ] )
    const publishedCourses = await Course.countDocuments({ status: 'published' })
    const revenueAgg = await Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }])
    const totalRevenue = revenueAgg[0]?.total || 0
    const totalStudents = await User.countDocuments({ role: 'student' })
    const totalEducators = await User.countDocuments({ role: 'educator' })
    const monthlyRevenue = await Payment.aggregate([
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, total: { $sum: '$amount' } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 6 }
    ])
    res.json({ totalUsers, totalEnrollments, totalPayments, totalRevenue, totalStudents, totalEducators, pendingCourses, publishedCourses, monthlyRevenue })
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const getUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(100)
    res.json(users)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params
    const { role } = req.body
    const user = await User.findOneAndUpdate({ clerkId: userId }, { role }, { new: true })
    await Activity.create({ userId: req.userId, type: 'role_changed', title: `Changed role to ${role}` }).catch(console.error)
    res.json(user)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const banUser = async (req, res) => {
  try {
    const { userId } = req.params
    const user = await User.findOne({ clerkId: userId })
    if (!user) return res.status(404).json({ message: 'User not found' })
    user.isBanned = !user.isBanned
    await user.save()
    await Activity.create({ userId: req.userId, type: user.isBanned ? 'user_banned' : 'user_unbanned', title: `${user.isBanned ? 'Banned' : 'Unbanned'} user` }).catch(console.error)
    res.json(user)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const getPendingCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: 'pending' }).sort({ createdAt: -1 })
    res.json(courses)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const approveCourse = async (req, res) => {
  try {
    const { courseId } = req.params
    const course = await Course.findByIdAndUpdate(courseId, { status: 'published' }, { new: true })
    if (!course) return res.status(404).json({ message: 'Course not found' })
    await Activity.create({ userId: req.userId, type: 'course_approved', title: `Approved course: ${course.title}` }).catch(console.error)
    res.json(course)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const rejectCourse = async (req, res) => {
  try {
    const { courseId } = req.params
    const { reason } = req.body
    const course = await Course.findByIdAndUpdate(courseId, { status: 'rejected' }, { new: true })
    if (!course) return res.status(404).json({ message: 'Course not found' })
    await Activity.create({ userId: req.userId, type: 'course_rejected', title: `Rejected course: ${course.title}` }).catch(console.error)
    res.json(course)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find().sort({ createdAt: -1 }).limit(100)
    res.json(payments)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const getAllEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find().sort({ createdAt: -1 }).limit(100)
    
    // Enrich with real course titles
    const courseIds = [...new Set(enrollments.map(e => String(e.courseId)))]
    const coursesRes = await Course.find({ _id: { $in: courseIds } })

    const enriched = enrollments.map(e => {
      const course = coursesRes.find(c => String(c._id) === String(e.courseId))
      return {
        ...e.toObject(),
        enrolledAt: e.createdAt,
        completed: e.progress === 100,
        courseTitle: course ? course.title : `Course #${e.courseId}`,
      }
    })
    res.json(enriched)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 })
    res.json(announcements)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, type, targetRole } = req.body
    const ann = await Announcement.create({ title, message, type, targetRole, createdBy: req.userId })
    await Activity.create({ userId: req.userId, type: 'announcement_sent', title: `Sent announcement: ${title}` }).catch(console.error)
    res.json(ann)
  } catch (err) { res.status(500).json({ message: err.message }) }
}

const deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: err.message }) }
}

module.exports = {
  getStats, getUsers, updateUserRole, banUser,
  getPendingCourses, approveCourse, rejectCourse,
  getAllPayments, getAllEnrollments,
  getAnnouncements, createAnnouncement, deleteAnnouncement
}