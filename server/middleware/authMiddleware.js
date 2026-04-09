const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node')
const User = require('../models/User')

const requireAuth = ClerkExpressRequireAuth({
  onError: (err, req, res) => {
    console.error('❌ Clerk Auth Error:', err.message)
    return res.status(401).json({ error: 'Unauthorized - Invalid or missing token' })
  }
})

const attachUser = async (req, res, next) => {
  try {
    const clerkId = req.auth?.userId

    if (!clerkId) {
      return res.status(401).json({ error: 'Unauthorized - No Clerk ID' })
    }

    let user = await User.findOne({ clerkId })

    if (!user) {
      user = await User.create({
        clerkId,
        role: 'student'
      })
    }

    req.dbUser = user
    req.userId = clerkId  // ✅ Critical fix: set req.userId so all controllers can use it
    next()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}

const protect = [requireAuth, attachUser]

module.exports = { requireAuth, attachUser, protect }