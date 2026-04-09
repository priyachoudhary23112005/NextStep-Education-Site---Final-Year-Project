const express = require('express')
const router = express.Router()
const { requireAuth, attachUser } = require('../middleware/authMiddleware')
const { adminOnly } = require('../middleware/adminMiddleware')
const User = require('../models/User')
const Enrollment = require('../models/Enrollment')   // ✅ was missing
const Wishlist = require('../models/Wishlist')
const { Clerk } = require('@clerk/clerk-sdk-node')

const clerk = Clerk({ secretKey: process.env.CLERK_SECRET_KEY })

// ✅ Sync user from Clerk to MongoDB — called on every app load
router.post('/sync', requireAuth, async (req, res) => {
  try {
    const clerkId = req.auth.userId
    let user = await User.findOne({ clerkId })

    if (!user) {
      let fullName = 'User'
      let email = ''
      let imageUrl = ''

      try {
        const clerkUser = await clerk.users.getUser(clerkId)
        fullName = `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User'
        email = clerkUser.emailAddresses[0]?.emailAddress || ''
        imageUrl = clerkUser.imageUrl || ''
      } catch (clerkErr) {
        console.log('Clerk fetch failed, using defaults:', clerkErr.message)
      }

      user = await User.create({
        clerkId,
        email: email || `${clerkId}@temp.com`,
        fullName,
        imageUrl,
        role: 'student',
        isProfileComplete: false,
      })
    } else {
      user.lastLogin = new Date()
    }

    // ✅ Apply forceRole for admin upgrade or educator signup (run for BOTH new and existing users)
    if (req.body?.forceRole === 'admin') {
      user.role = 'admin'
      console.log(`✅ User ${clerkId} upgraded to admin role`)
    } else if (req.body?.forceRole === 'educator') {
      user.role = 'educator'
      user.educatorStatus = 'pending'
      user.profile = {
        ...(user.profile || {}),
        ...req.body.profile
      }
      console.log(`✅ User ${clerkId} upgraded to educator role`)
      
      try {
        await clerk.users.updateUserMetadata(user.clerkId, {
          publicMetadata: { role: 'educator', educatorStatus: 'pending' },
        })
      } catch (clerkErr) {
        console.log('Clerk metadata update failed:', clerkErr.message)
      }
    } else if (req.body?.forceRole === 'student') {
      user.role = 'student'
      console.log(`✅ User ${clerkId} assigned to student role`)
    }

    user.markModified('profile')
    await user.save()

    res.json({ user })
  } catch (err) {
    console.error('Sync error:', err.message)
    res.status(500).json({ error: err.message })
  }
})


// ✅ Complete profile after first signup
router.post('/complete-profile', requireAuth, attachUser, async (req, res) => {
  try {
    const { role, bio, subjectExpertise, experience, linkedin, website } = req.body
    const user = req.dbUser

    if (role === 'educator') {
      user.role = 'educator'
      user.educatorStatus = 'pending'
      user.profile = {
        bio: bio || '',
        subjectExpertise: subjectExpertise || [],
        experience: experience || '',
        linkedin: linkedin || '',
        website: website || '',
      }

      // Update Clerk metadata
      try {
        await clerk.users.updateUserMetadata(user.clerkId, {
          publicMetadata: { role: 'educator', educatorStatus: 'pending' },
        })
      } catch (clerkErr) {
        console.log('Clerk metadata update failed:', clerkErr.message)
      }
    } else {
      user.role = 'student'
      user.profile = {
        bio: bio || '',
        subjectExpertise: [],
        experience: '',
        linkedin: '',
        website: '',
      }

      try {
        await clerk.users.updateUserMetadata(user.clerkId, {
          publicMetadata: { role: 'student' },
        })
      } catch (clerkErr) {
        console.log('Clerk metadata update failed:', clerkErr.message)
      }
    }

    user.isProfileComplete = true
    await user.save()
    res.json({ user })
  } catch (err) {
    console.error('Complete profile error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

// ✅ Get current user
router.get('/me', requireAuth, attachUser, async (req, res) => {
  try {
    const user = await User.findById(req.dbUser._id)
    res.json({ user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Get all users (admin only)
router.get('/all', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-__v').sort({ createdAt: -1 })
    res.json({ users })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Change user role (admin only)
router.patch('/role/:userId', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    const { role, educatorStatus } = req.body
    const user = await User.findById(req.params.userId)
    if (!user) return res.status(404).json({ error: 'User not found' })

    if (role) user.role = role
    if (educatorStatus) user.educatorStatus = educatorStatus
    await user.save()

    try {
      await clerk.users.updateUserMetadata(user.clerkId, {
        publicMetadata: { role: user.role, educatorStatus: user.educatorStatus },
      })
    } catch (clerkErr) {
      console.log('Clerk metadata update failed:', clerkErr.message)
    }

    res.json({ user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Delete user (admin only)
router.delete('/:userId', requireAuth, attachUser, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.userId)
    res.json({ message: 'User deleted' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Get wishlist
router.get('/wishlist', requireAuth, attachUser, async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ userId: req.userId })
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.userId, courseIds: [] })
    }
    res.json(wishlist)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Toggle wishlist add/remove
router.post('/wishlist/toggle', requireAuth, attachUser, async (req, res) => {
  try {
    const { courseId } = req.body
    let wishlist = await Wishlist.findOne({ userId: req.userId })
    if (!wishlist) {
      wishlist = await Wishlist.create({ userId: req.userId, courseIds: [] })
    }

    const exists = wishlist.courseIds.includes(courseId)
    if (exists) {
      wishlist.courseIds = wishlist.courseIds.filter(id => String(id) !== String(courseId))
    } else {
      wishlist.courseIds.push(courseId)
    }

    await wishlist.save()
    res.json(wishlist)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Get user profile (full)
router.get('/profile', requireAuth, attachUser, async (req, res) => {
  try {
    const user = req.dbUser
    const profile = user.profile || {}
    res.json({
      name: user.fullName || '',
      email: user.email || '',
      imageUrl: user.imageUrl || '',
      role: user.role || 'student',
      bio: profile.bio || '',
      phone: profile.phone || '',
      linkedin: profile.linkedin || '',
      website: profile.website || '',
      location: profile.location || '',
      portfolio: profile.portfolio || '',
      interests: profile.interests || [],
      skills: profile.skills || [],
      subjectExpertise: profile.subjectExpertise || [],
      experience: profile.experience || '',
      education: profile.education || [],
      projects: profile.projects || [],
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ✅ Update user profile (full)
router.put('/profile', requireAuth, attachUser, async (req, res) => {
  try {
    const user = req.dbUser
    const { name, bio, phone, linkedin, website, location, portfolio,
            interests, skills, subjectExpertise, experience, education, projects } = req.body

    if (!user.profile) user.profile = {}
    if (name) user.fullName = name
    if (bio !== undefined) user.profile.bio = bio
    if (phone !== undefined) user.profile.phone = phone
    if (linkedin !== undefined) user.profile.linkedin = linkedin
    if (website !== undefined) user.profile.website = website
    if (location !== undefined) user.profile.location = location
    if (portfolio !== undefined) user.profile.portfolio = portfolio
    if (interests !== undefined) user.profile.interests = interests
    if (skills !== undefined) user.profile.skills = skills
    if (subjectExpertise !== undefined) user.profile.subjectExpertise = subjectExpertise
    if (experience !== undefined) user.profile.experience = experience
    if (education !== undefined) user.profile.education = education
    if (projects !== undefined) user.profile.projects = projects

    user.markModified('profile')
    await user.save()

    const p = user.profile
    res.json({
      name: user.fullName,
      email: user.email,
      imageUrl: user.imageUrl,
      role: user.role,
      bio: p.bio || '',
      phone: p.phone || '',
      linkedin: p.linkedin || '',
      website: p.website || '',
      location: p.location || '',
      portfolio: p.portfolio || '',
      interests: p.interests || [],
      skills: p.skills || [],
      subjectExpertise: p.subjectExpertise || [],
      experience: p.experience || '',
      education: p.education || [],
      projects: p.projects || [],
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
