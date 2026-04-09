const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const connectDB = require('./config/db')

dotenv.config()

// ✅ MUST set this before importing any Clerk middleware
process.env.CLERK_SECRET_KEY = process.env.CLERK_SECRET_KEY

connectDB()

const app = express()

// ✅ Webhook route FIRST (needs raw body)
const webhookRoutes = require('./routes/webhookRoutes')
app.use('/api/webhooks/clerk', express.raw({ type: 'application/json' }), webhookRoutes)

// ✅ CORS - must be before body parser
app.use(cors({
  origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}))

// ✅ Body parser
app.use(express.json())

// ✅ Routes
const courseRoutes = require('./routes/courseRoutes')
const userRoutes = require('./routes/userRoutes')
const paymentRoutes = require('./routes/paymentRoutes')
const quizRoutes = require('./routes/quizRoutes')
const adminRoutes = require('./routes/adminRoutes')
const enrollmentRoutes = require('./routes/enrollmentRoutes')
const chatRoutes = require('./routes/chatRoutes')
const studyRoutes = require('./routes/studyRoutes')
const resumeRoutes = require('./routes/resumeRoutes')
const educatorRoutes = require('./routes/educatorRoutes')
const activityRoutes = require('./routes/activityRoutes')  // ✅ NEW
const messageRoutes = require('./routes/messageRoutes')  // ✅ Messaging

app.use('/api/courses', courseRoutes)
app.use('/api/users', userRoutes)
app.use('/api/payments', paymentRoutes)
app.use('/api/quiz', quizRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/enrollments', enrollmentRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/study', studyRoutes)
app.use('/api/resume', resumeRoutes)
app.use('/api/educator', educatorRoutes)
app.use('/api/activities', activityRoutes)  // ✅ NEW
app.use('/api/messages', messageRoutes)  // ✅ Messaging


app.get('/', (req, res) => res.send('NextStep API Running ✅'))

const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`))