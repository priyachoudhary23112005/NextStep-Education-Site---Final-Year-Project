const User = require('../models/User')
const Wishlist = require('../models/Wishlist')
const Activity = require('../models/Activity')
const Course = require('../models/Course')

const getProfile = async (req, res) => {
  try {
    let user = await User.findOne({ clerkId: req.userId })
    if (!user) user = await User.create({ clerkId: req.userId })
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

const updateProfile = async (req, res) => {
  try {
    const { name, bio, phone, linkedin, interests } = req.body
    const user = await User.findOneAndUpdate(
      { clerkId: req.userId },
      { name, bio, phone, linkedin, interests },
      { new: true, upsert: true }
    )
    res.json(user)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.userId })
    if (!wishlist) wishlist = await Wishlist.create({ userId: req.userId, courseIds: [] })
    res.json(wishlist)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

const toggleWishlist = async (req, res) => {
  try {
    const { courseId } = req.body
    let wishlist = await Wishlist.findOne({ userId: req.userId })
    if (!wishlist) wishlist = await Wishlist.create({ userId: req.userId, courseIds: [] })
    const exists = wishlist.courseIds.includes(courseId)
    if (exists) {
      wishlist.courseIds = wishlist.courseIds.filter(id => id !== courseId)
    } else {
      wishlist.courseIds.push(courseId)
      try {
        const course = await Course.findById(courseId)
        if (course) {
          await Activity.create({
            userId: req.userId,
            type: 'wishlist',
            title: `Added "${course.title}" to Wishlist`,
            icon: '❤️'
          })
        }
      } catch (err) {}
    }
    await wishlist.save()
    res.json(wishlist)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
}

module.exports = { getProfile, updateProfile, getWishlist, toggleWishlist }