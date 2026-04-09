const express = require('express')
const router = express.Router()
require('dotenv').config()

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

const Enrollment = require('../models/Enrollment')
const Payment = require('../models/Payment')
const Course = require('../models/Course')
const Activity = require('../models/Activity')
const User = require('../models/User')

const { requireAuth, attachUser } = require('../middleware/authMiddleware')

// ================= CREATE CHECKOUT =================
router.post('/create-checkout-session', requireAuth, attachUser, async (req, res) => {
  const { courseId, courseTitle, price, userEmail } = req.body

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: userEmail,

      metadata: {
        courseId: String(courseId),
        userId: req.dbUser._id.toString(),
        clerkId: req.userId,
        courseTitle,
      },

      line_items: [{
        price_data: {
          currency: 'inr',
          product_data: {
            name: courseTitle,
            description: `Full lifetime access to ${courseTitle}`,
          },
          unit_amount: price * 100,
        },
        quantity: 1,
      }],

      success_url: `${process.env.CLIENT_URL}/payment/success?courseId=${courseId}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/payment/cancel?courseId=${courseId}`,
    })

    res.json({ url: session.url })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// ================= PAYMENT HISTORY =================
router.get('/history', requireAuth, attachUser, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.dbUser._id.toString() })
      .sort({ createdAt: -1 })

    res.json(payments)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ================= VERIFY SESSION (For local tests without Webhook) =================
router.post('/verify-session', requireAuth, attachUser, async (req, res) => {
  const { sessionId } = req.body
  try {
    if (!sessionId) return res.status(400).json({ message: 'Missing session ID' })
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    if (session.payment_status === 'paid') {
      const { courseId, userId, clerkId, courseTitle } = session.metadata
      const existing = await Enrollment.findOne({ userId, courseId })
      if (!existing) {
        await Enrollment.create({
          userId, clerkId, courseId, courseTitle,
          paymentStatus: 'paid', amountPaid: session.amount_total / 100,
          progress: 0, completedLectures: [],
        })
        await Activity.create({ userId: clerkId, type: 'enrollment', title: `Enrolled in "${courseTitle}"`, icon: '📚' }).catch(() => {})
        await Payment.create({
          userId: userId, courseId: String(courseId), courseTitle,
          amount: session.amount_total / 100, stripeSessionId: session.id, status: 'completed',
        })
        await Activity.create({ userId: clerkId, type: 'payment', title: `Purchased "${courseTitle}"`, icon: '💳' }).catch(() => {})
        
        // educator activity
        try {
          const course = await Course.findById(courseId)
          if (course && course.instructorId) {
            const student = await User.findOne({ _id: userId }) || await User.findOne({ clerkId: clerkId })
            await Activity.create({ userId: course.instructorId, type: 'payment', title: `Sales: ₹${session.amount_total / 100}`, description: `Course "${courseTitle}" purchased by ${student ? student.fullName : 'A user'}`, icon: '💰' })
          }
        } catch (actErr) { console.error('Educator activity error:', actErr.message) }
      }
      return res.json({ success: true, message: 'Database updated' })
    }
    return res.json({ success: false, message: 'Not paid' })
  } catch (err) {
    console.error('Verify error:', err)
    return res.status(500).json({ error: err.message })
  }
})

// ================= STRIPE WEBHOOK =================
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature']
  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object

    const { courseId, userId, clerkId, courseTitle } = session.metadata

    try {
      // ✅ Create Enrollment
      const existing = await Enrollment.findOne({ userId, courseId })

      if (!existing) {
        await Enrollment.create({
          userId,
          clerkId,
          courseId,
          courseTitle,
          paymentStatus: 'paid',
          amountPaid: session.amount_total / 100,
          progress: 0,
          completedLectures: [],
        })
        await Activity.create({
          userId: clerkId,
          type: 'enrollment',
          title: `Enrolled in "${courseTitle}"`,
          icon: '📚'
        }).catch(err => console.error(err))
      }

      // ✅ Create Payment
      await Payment.create({
        userId: userId,
        courseId: String(courseId),
        courseTitle,
        amount: session.amount_total / 100,
        stripeSessionId: session.id,
        status: 'completed',
      })
      await Activity.create({
        userId: clerkId,
        type: 'payment',
        title: `Purchased "${courseTitle}"`,
        icon: '💳'
      }).catch(err => console.error(err))

      // educator event
      try {
        const course = await Course.findById(courseId)
        if (course && course.instructorId) {
          const student = await User.findOne({ _id: userId }) || await User.findOne({ clerkId: clerkId })
          await Activity.create({ userId: course.instructorId, type: 'payment', title: `Sales: ₹${session.amount_total / 100}`, description: `Course "${courseTitle}" purchased by ${student ? student.fullName : 'A user'}`, icon: '💰' }).catch(() => {})
        }
      } catch (actErr) { console.error('Educator activity error:', actErr.message) }

    } catch (err) {
      console.error("Webhook DB Error:", err.message)
    }
  }

  res.json({ received: true })
})

module.exports = router