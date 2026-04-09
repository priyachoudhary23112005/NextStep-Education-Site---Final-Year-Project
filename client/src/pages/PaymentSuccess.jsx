import { useEffect,useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, BookOpen, ArrowRight, Home } from 'lucide-react'
import { fetchCourseById } from '../utils/courseData'
import { Loader2 } from 'lucide-react'
import { useApi } from '../utils/api'

export default function PaymentSuccess() {
  const api = useApi()
  const [searchParams] = useSearchParams()
  const [course, setCourse] = useState(null)
const [loading, setLoading] = useState(true)
  const courseId = searchParams.get('courseId')
  const sessionId = searchParams.get('session_id')
  
  useEffect(() => {
  if (!courseId) return

  fetchCourseById(courseId)
    .then(data => {
      setCourse(data)
      setLoading(false)
    })
    .catch(() => setLoading(false))
}, [courseId])
  

  useEffect(() => {
    if (courseId) {
      const enrolled = JSON.parse(localStorage.getItem('enrolledCourses') || '[]')
      if (!enrolled.includes(String(courseId)) && !enrolled.includes(Number(courseId))) {
        enrolled.push(String(courseId))
        localStorage.setItem('enrolledCourses', JSON.stringify(enrolled))
      }
    }
  }, [courseId])

  useEffect(() => {
    const verifyDevPayment = async () => {
      if (!sessionId) return
      try {
        await api.post('/api/payments/verify-session', { sessionId })
      } catch(err) {
        console.error('Session verify failed:', err)
      }
    }
    verifyDevPayment()
  }, [sessionId])

  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )
}

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-3xl shadow-xl border border-gray-100 p-10 max-w-lg w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-10 h-10 text-green-600" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful! 🎉</h1>
          <p className="text-gray-500 mb-6">
            {course
              ? `You've enrolled in "${course.title}". Start learning now!`
              : "You've successfully enrolled in the course. Start learning now!"}
          </p>

          {course && (
            <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 mb-6 text-left">
              <div className={`h-20 rounded-xl bg-gradient-to-br ${course.thumbnail} mb-3 flex items-center justify-center`}>
                <span className="text-white text-4xl font-black opacity-30">{course.category[0]}</span>
              </div>
              <h3 className="font-bold text-gray-900 text-sm mb-1">{course.title}</h3>
              <p className="text-gray-500 text-xs">{course.instructor}</p>
            </div>
          )}

          <div className="space-y-3">
            <Link
              to="/dashboard/student"
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Go to My Learning
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="w-full border border-gray-200 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}