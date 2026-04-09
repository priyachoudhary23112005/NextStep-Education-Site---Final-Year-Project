import { useState,useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { motion } from 'framer-motion'
import {
  ArrowLeft, Shield, Lock, CreditCard,
  CheckCircle, Star, Clock, BookOpen, Award
} from 'lucide-react'
import { Loader2 } from 'lucide-react'
import {useApi} from '../utils/api'
import { useAuth } from '@clerk/clerk-react'

export default function Payment() {
  const api = useApi()
  const { getToken } = useAuth()
  const { id } = useParams()
  const { user, isSignedIn } = useUser()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
   

  const [course, setCourse] = useState(null)
const [courseLoading, setCourseLoading] = useState(true)

useEffect(() => {
  const getCourse = async () => {
    try {
      const res = await api.get(`/api/courses/${id}`)
      setCourse(res.data.course)
    } catch (err) {
      console.error(err)
    } finally {
      setCourseLoading(false)
    }
  }

  getCourse()
}, [id])

if (courseLoading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
    </div>
  )
}

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Course Not Found</h2>
          <Link to="/courses" className="text-primary-600 font-medium">← Back to Courses</Link>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    navigate('/')
    return null
  }

  const discount = Math.round((1 - course.price / course.originalPrice) * 100)

const handlePayment = async () => {
  setLoading(true)
  setError('')
  try {
    // ✅ Use the useApi hook which automatically adds the token
    const { data } = await api.post('/api/payments/create-checkout-session', {
      courseId: course._id,
      courseTitle: course.title,
      price: course.price,
      userId: user.id,
      userEmail: user.primaryEmailAddress?.emailAddress,
    })
    window.location.href = data.url
  } catch (err) {
    console.error(err)
    setError('Payment failed. Please try again.')
    setLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to={`/courses/${course._id}`} className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm font-medium mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Course
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* LEFT - Payment Form */}
          <div className="lg:col-span-3 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
            >
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Complete Your Purchase</h1>
              <p className="text-gray-500 text-sm mb-6">You're one step away from unlocking this course</p>

              <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 mb-6">
                <div className="flex items-center gap-2 mb-1">
                  <Shield className="w-4 h-4 text-primary-600" />
                  <span className="text-primary-700 font-semibold text-sm">30-Day Money-Back Guarantee</span>
                </div>
                <p className="text-primary-600 text-xs">Not satisfied? Get a full refund within 30 days, no questions asked.</p>
              </div>

              <div className="border border-gray-200 rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-3">Account Details</p>
                <div className="flex items-center gap-3">
                  <img src={user.imageUrl} alt={user.fullName} className="w-10 h-10 rounded-full border-2 border-primary-200" />
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{user.fullName}</p>
                    <p className="text-gray-500 text-xs">{user.primaryEmailAddress?.emailAddress}</p>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-3">Payment Method</p>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-700 font-medium">Credit / Debit Card via Stripe</span>
                  <div className="ml-auto flex gap-1">
                    {['VISA', 'MC', 'AMEX'].map(b => (
                      <span key={b} className="text-xs bg-white border border-gray-200 px-1.5 py-0.5 rounded font-bold text-gray-600">{b}</span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Your payment is secured by Stripe. We never store your card details.
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <p className="text-red-600 text-sm font-medium">{error}</p>
                </div>
              )}

              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-primary-300 text-white font-bold py-4 rounded-xl transition-all duration-300 hover:-translate-y-0.5 shadow-lg hover:shadow-xl text-base flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Redirecting to Stripe...
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Pay ₹{course.price} Securely
                  </>
                )}
              </button>
            </motion.div>
          </div>

          {/* RIGHT - Order Summary */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24"
            >
              <div className={`h-32 bg-gradient-to-br ${course.thumbnail} flex items-center justify-center`}>
                <span className="text-white text-5xl font-black opacity-30">{course.category[0]}</span>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-gray-900 text-base mb-1 line-clamp-2">{course.title}</h3>
                <p className="text-gray-500 text-sm mb-4">{course.instructor}</p>

                <div className="space-y-2 mb-4">
                  {[
                    { icon: Star, text: `${course.rating} rating (${(course.students / 1000).toFixed(0)}K students)` },
                    { icon: Clock, text: `${course.totalHours} hours of content` },
                    { icon: BookOpen, text: `${course.totalLectures} lectures` },
                    { icon: Award, text: 'Certificate of completion' },
                  ].map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <Icon className="w-4 h-4 text-primary-500 flex-shrink-0" />
                      <span>{text}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Original Price</span>
                    <span className="text-gray-400 line-through">₹{course.originalPrice}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600 font-medium">Discount ({discount}% off)</span>
                    <span className="text-green-600 font-medium">-₹{course.originalPrice - course.price}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-gray-100">
                    <span className="text-gray-900">Total</span>
                    <span className="text-primary-700">₹{course.price}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {['Lifetime access', 'Access on mobile & desktop', '30-day money-back guarantee'].map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      <span className="text-xs text-gray-600">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}