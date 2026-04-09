const express = require('express')
const router = express.Router()
const { Webhook } = require('svix')
const User = require('../models/User')

router.post('/', express.raw({ type: 'application/json' }), async (req, res) => {
  console.log("🔥 WEBHOOK HIT")
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET
  if (!WEBHOOK_SECRET) return res.status(400).json({ error: 'No webhook secret' })
  const headers = req.headers
  const payload = req.body
  const wh = new Webhook(WEBHOOK_SECRET)
  let evt
  try {
    evt = wh.verify(payload.toString(), {
      'svix-id': headers['svix-id'],
      'svix-timestamp': headers['svix-timestamp'],
      'svix-signature': headers['svix-signature'],
    })
    console.log("✅ VERIFIED:", evt.type)
  } catch (err) {
    return res.status(400).json({ error: 'Webhook verification failed' })
  }
  const { type, data } = evt
  if (type === 'user.created') {
    console.log("👤 Creating user in DB...")
    await User.create({
      clerkId: data.id,
      email: data.email_addresses[0]?.email_address || '',
      fullName: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
      imageUrl: data.image_url || '',
      role: 'student',
      isProfileComplete: false,
    })
    console.log("✅ User saved in DB")
  }
  if (type === 'user.created') {
  console.log("👤 Creating user in DB...")

  const email = data.email_addresses[0]?.email_address || ''

  // ✅ CHECK IF USER EXISTS
  const existingUser = await User.findOne({
    $or: [
      { clerkId: data.id },
      { email: email }
    ]
  })

  if (existingUser) {
    console.log("⚠️ User already exists, skipping...")
  } else {
    await User.create({
      clerkId: data.id,
      email: email,
      fullName: `${data.first_name || ''} ${data.last_name || ''}`.trim(),
      imageUrl: data.image_url || '',
      role: 'student',
      isProfileComplete: false,
    })

    console.log("✅ User saved in DB")
  }
}
  if (type === 'user.deleted') {
    await User.findOneAndDelete({ clerkId: data.id })
  }
  res.json({ received: true })
})

module.exports = router