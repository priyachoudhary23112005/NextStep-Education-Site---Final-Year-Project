import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUser } from '@clerk/clerk-react'
import {
  Star, Users, Clock, BarChart2, Globe, Award,
  CheckCircle, ChevronDown, ChevronUp, Play,
  BookOpen, ArrowLeft, Share2, Heart, Lock
} from 'lucide-react'
import VideoPlayer from '../components/VideoPlayer'
import CourseCard from '../components/CourseCard'
import axios from 'axios'
import { Loader2 } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
}

const levelColors = {
  Beginner: 'bg-green-100 text-green-700',
  Intermediate: 'bg-yellow-100 text-yellow-700',
  Advanced: 'bg-red-100 text-red-700',
}

function CurriculumItem({ chapter, index }) {
  const [open, setOpen] = useState(index === 0)
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-3 text-left">
          <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
            {index + 1}
          </span>
          <div>
            <p className="font-semibold text-gray-800 text-sm">{chapter.chapter}</p>
            <p className="text-xs text-gray-500">{chapter.lectures} lectures • {chapter.duration}</p>
          </div>
        </div>
        {open
          ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
          : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />}
      </button>
      {open && (
        <div className="divide-y divide-gray-100">
          {chapter.items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 px-5 py-3">
              <Lock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span className="text-sm text-gray-600">{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ReviewCard({ review }) {
  return (
    <div className="flex gap-4 py-5 border-b border-gray-100 last:border-0">
      <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
        {review.avatar}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-3 mb-1 flex-wrap">
          <span className="font-semibold text-gray-800 text-sm">{review.name}</span>
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            ))}
          </div>
          <span className="text-xs text-gray-400">{review.date}</span>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>
      </div>
    </div>
  )
}

export default function CourseDetail() {
  const { id } = useParams()
  const { isSignedIn } = useUser()
  const navigate = useNavigate()

  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [related, setRelated] = useState([])
  const [wishlist, setWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [enrolling, setEnrolling] = useState(false)
  const [showAllCurriculum, setShowAllCurriculum] = useState(false)

  // ── Fetch course ──────────────────────────────────────────────
  useEffect(() => {
    if (!id || id === 'undefined') return
    const getCourse = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/courses/${id}`)
        setCourse(res.data.course)
      } catch (err) {
        console.error('Error fetching course:', err)
      } finally {
        setLoading(false)
      }
    }
    getCourse()
  }, [id])

  // ── Fetch related courses by same category ────────────────────
  useEffect(() => {
    if (!course) return
    const fetchRelated = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/courses`)
        const all = res.data.courses || []
        const filtered = all
          .filter(c => c.category === course.category && String(c._id) !== String(course._id))
          .slice(0, 3)
        setRelated(filtered)
      } catch (err) {
        console.error('Related courses error:', err)
      }
    }
    fetchRelated()
  }, [course])

  // ── Check if already wishlisted ───────────────────────────────
  useEffect(() => {
    if (!isSignedIn || !course) return
    const checkWishlist = async () => {
      try {
        const token = await window.Clerk?.session?.getToken()
        if (!token) return
        const res = await axios.get(`${API_URL}/api/users/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        const ids = res.data?.courseIds || []
        setWishlist(ids.some(wid => String(wid) === String(course._id)))
      } catch (err) {
        console.error('Wishlist check error:', err)
      }
    }
    checkWishlist()
  }, [isSignedIn, course])

  // ── Log browse activity ──────────────────────────────────────────────
  useEffect(() => {
    if (!isSignedIn || !course) return
    const logBrowseActivity = async () => {
      try {
        const token = await window.Clerk?.session?.getToken()
        if (!token) return
        
        // Use a debounce mechanism via localStorage to prevent spamming
        const lastBrowseKey = `last_browse_${course._id}`
        const lastBrowseTime = localStorage.getItem(lastBrowseKey)
        const now = Date.now()
        
        // Only log once every 1 hour per course
        if (!lastBrowseTime || now - Number(lastBrowseTime) > 3600000) {
           await axios.post(`${API_URL}/api/activities/log`, {
             type: 'study',
             title: `Browsed course "${course.title}"`,
             icon: '📖'
           }, {
             headers: { Authorization: `Bearer ${token}` }
           })
           localStorage.setItem(lastBrowseKey, String(now))
        }
      } catch (err) {
        console.error('Log browse error:', err)
      }
    }
    logBrowseActivity()
  }, [isSignedIn, course])

  if (!id || id === 'undefined') return null

  if (loading) {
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
          <Link to="/courses" className="text-primary-600 hover:text-primary-700 font-medium">
            ← Back to Courses
          </Link>
        </div>
      </div>
    )
  }

  const displayedCurriculum = showAllCurriculum ? course.curriculum : course.curriculum.slice(0, 4)
  const discount = Math.round((1 - course.price / course.originalPrice) * 100)

  // ── Enroll: calls API for free courses so it saves to DB ──────
  const handleEnroll = async () => {
    if (!isSignedIn) { navigate('/sign-in'); return }

    if (course.price === 0) {
      setEnrolling(true)
      try {
        const token = await window.Clerk?.session?.getToken()
        if (token) {
          await axios.post(
            `${API_URL}/api/enrollments/free`,
            { courseId: String(course._id), courseTitle: course.title },
            { headers: { Authorization: `Bearer ${token}` } }
          )
        }
      } catch (err) {
        // 400 means already enrolled — that is fine, just navigate
        if (err?.response?.status !== 400) {
          console.error('Free enroll error:', err?.response?.data || err.message)
        }
      } finally {
        setEnrolling(false)
      }
      navigate('/dashboard/student')
      return
    }

    navigate(`/payment/${course._id}`)
  }

  // ── Wishlist toggle: saves to DB ──────────────────────────────
  const handleWishlistToggle = async () => {
    if (!isSignedIn) { navigate('/sign-in'); return }
    setWishlistLoading(true)
    try {
      const token = await window.Clerk?.session?.getToken()
      if (!token) return
      await axios.post(
        `${API_URL}/api/users/wishlist/toggle`,
        { courseId: String(course._id) },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setWishlist(prev => !prev)
    } catch (err) {
      console.error('Wishlist toggle error:', err?.response?.data || err.message)
    } finally {
      setWishlistLoading(false)
    }
  }

  const EnrollCard = () => (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className={`h-3 bg-gradient-to-r ${course.thumbnail}`} />
      <div className="p-6">
        <div className="mb-4">
          {course.price === 0 ? (
            <span className="text-3xl font-bold text-green-600">Free</span>
          ) : (
            <div className="flex items-end gap-3">
              <span className="text-3xl font-bold text-gray-900">₹{course.price}</span>
              <span className="text-lg text-gray-400 line-through mb-0.5">₹{course.originalPrice}</span>
              <span className="text-sm font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg mb-0.5">{discount}% off</span>
            </div>
          )}
          {course.price > 0 && (
            <p className="text-red-500 text-xs font-medium mt-1">⏰ 2 days left at this price!</p>
          )}
        </div>

        <button
          onClick={handleEnroll}
          disabled={enrolling}
          className={`w-full py-3.5 rounded-xl font-bold text-base mb-3 transition-all duration-300 hover:-translate-y-0.5 shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed ${
            course.price === 0 ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white'
          }`}
        >
          {enrolling
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Enrolling...</>
            : course.price === 0 ? '🎓 Enroll Free Now' : '🚀 Enroll Now'}
        </button>

        <button
          onClick={handleWishlistToggle}
          disabled={wishlistLoading}
          className={`w-full py-3 rounded-xl font-semibold text-sm border transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 ${
            wishlist ? 'border-red-200 text-red-500 bg-red-50' : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlist ? 'fill-red-500 text-red-500' : ''}`} />
          {wishlistLoading ? 'Saving...' : wishlist ? 'Wishlisted ✓' : 'Add to Wishlist'}
        </button>

        <div className="mt-5 space-y-2.5">
          {[
            { icon: Clock, text: `${course.totalHours} hours of content` },
            { icon: BookOpen, text: `${course.totalLectures} lectures` },
            { icon: BarChart2, text: `${course.level} level` },
            { icon: Globe, text: `${course.language} language` },
            { icon: Award, text: 'Certificate of completion' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
              <Icon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-gray-400 mt-4">30-Day Money-Back Guarantee</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-gray-900 via-primary-900 to-primary-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/courses" className="flex items-center gap-1 text-blue-300 hover:text-white transition-colors text-sm">
              <ArrowLeft className="w-4 h-4" /> Back to Courses
            </Link>
          </div>
          <div className="grid lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2">
              <motion.div initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
                <motion.div variants={fadeUp} className="flex flex-wrap gap-2 mb-4">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${levelColors[course.level]}`}>{course.level}</span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 text-white border border-white/20">{course.category}</span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-400/20 text-yellow-300 border border-yellow-400/30">{course.badge}</span>
                </motion.div>
                <motion.h1 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                  {course.title}
                </motion.h1>
                <motion.p variants={fadeUp} className="text-blue-100 text-base leading-relaxed mb-5">
                  {course.description}
                </motion.p>
                <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-5 mb-5">
                  <div className="flex items-center gap-1.5">
                    <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-white font-bold">{course.rating}</span>
                    <span className="text-blue-300 text-sm">({(course.students / 1000).toFixed(0)}K students)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-200 text-sm">
                    <Users className="w-4 h-4" />
                    <span>{course.students.toLocaleString()} enrolled</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-200 text-sm">
                    <Clock className="w-4 h-4" />
                    <span>{course.totalHours} hours</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-blue-200 text-sm">
                    <Globe className="w-4 h-4" />
                    <span>{course.language}</span>
                  </div>
                </motion.div>
                <motion.div variants={fadeUp} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-400 flex items-center justify-center text-white font-bold text-sm">
                    {course.instructorAvatar}
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">Created by <span className="text-blue-300 font-semibold">{course.instructor}</span></p>
                    <p className="text-blue-300 text-xs">Last updated {course.lastUpdated}</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
            <div className="hidden lg:block">
              <div className="sticky top-24"><EnrollCard /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden max-w-7xl mx-auto px-4 sm:px-6 -mt-4 mb-6">
        <VideoPlayer youtubeId={course.youtubeId} title={course.title} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="hidden lg:block">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Play className="w-5 h-5 text-primary-600" /> Course Preview
              </h2>
              <VideoPlayer youtubeId={course.youtubeId} title={course.title} />
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-5">What You'll Learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {course.whatYouLearn.map((item, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700 text-sm leading-relaxed">{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Requirements</h2>
              <ul className="space-y-2.5">
                {course.requirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-2 flex-shrink-0" />
                    <span className="text-gray-700 text-sm">{req}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Course Curriculum</h2>
              <p className="text-gray-500 text-sm mb-5">
                {course.curriculum.length} chapters • {course.totalLectures} lectures • {course.totalHours} hours
              </p>
              <div className="space-y-3">
                {displayedCurriculum.map((chapter, i) => (
                  <CurriculumItem key={chapter._id || i} chapter={chapter} index={i} />
                ))}
              </div>
              {course.curriculum.length > 4 && (
                <button
                  onClick={() => setShowAllCurriculum(!showAllCurriculum)}
                  className="mt-4 w-full py-3 border border-primary-200 text-primary-600 rounded-xl text-sm font-semibold hover:bg-primary-50 transition-colors flex items-center justify-center gap-1"
                >
                  {showAllCurriculum
                    ? <><ChevronUp className="w-4 h-4" /> Show Less</>
                    : <><ChevronDown className="w-4 h-4" /> Show {course.curriculum.length - 4} More Chapters</>}
                </button>
              )}
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-5">Your Instructor</h2>
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-blue-600 flex items-center justify-center text-white text-xl font-bold flex-shrink-0">
                  {course.instructorAvatar}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{course.instructor}</h3>
                  <div className="flex flex-wrap gap-4 my-2">
                    <span className="flex items-center gap-1 text-sm text-gray-600">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> {course.instructorRating} Rating
                    </span>
                    <span className="flex items-center gap-1 text-sm text-gray-600">
                      <Users className="w-4 h-4 text-gray-400" /> {(course.instructorStudents / 1000).toFixed(0)}K Students
                    </span>
                    <span className="flex items-center gap-1 text-sm text-gray-600">
                      <BookOpen className="w-4 h-4 text-gray-400" /> {course.instructorCourses} Courses
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{course.instructorBio}</p>
                </div>
              </div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Student Reviews</h2>
              <div className="flex items-center gap-4 mb-6 p-4 bg-primary-50 rounded-xl">
                <div className="text-center">
                  <div className="text-5xl font-bold text-primary-700">{course.rating}</div>
                  <div className="flex items-center gap-0.5 mt-1 justify-center">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.floor(course.rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                    ))}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Course Rating</div>
                </div>
                <div className="flex-1">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = course.reviews.filter(r => r.rating === star).length
                    const pct = course.reviews.length > 0 ? (count / course.reviews.length) * 100 : 0
                    return (
                      <div key={star} className="flex items-center gap-2 mb-1">
                        <div className="flex-1 bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-yellow-400 h-full rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="flex items-center gap-0.5 flex-shrink-0">
                          {[...Array(star)].map((_, i) => <Star key={i} className="w-2.5 h-2.5 fill-yellow-400 text-yellow-400" />)}
                        </div>
                        <span className="text-xs text-gray-500 w-6 text-right">{Math.round(pct)}%</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <div>
                {course.reviews.map((review, i) => (
                  <ReviewCard key={review._id || i} review={review} />
                ))}
              </div>
            </motion.div>

            {/* RELATED COURSES — now fetched from API */}
            {related.length > 0 && (
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <h2 className="text-xl font-bold text-gray-900 mb-5">Related Courses</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {related.map((c, i) => (
                    <CourseCard key={c._id || i} course={c} />
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <EnrollCard />
              <button className="w-full flex items-center justify-center gap-2 py-3 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors font-medium">
                <Share2 className="w-4 h-4" /> Share this Course
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE BOTTOM BAR */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 z-50 shadow-2xl">
        <div className="flex items-center justify-between gap-4 max-w-lg mx-auto">
          <div>
            {course.price === 0 ? (
              <span className="text-xl font-bold text-green-600">Free</span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-gray-900">₹{course.price}</span>
                <span className="text-sm text-gray-400 line-through">₹{course.originalPrice}</span>
              </div>
            )}
          </div>
          <button
            onClick={handleEnroll}
            disabled={enrolling}
            className={`flex-1 py-3 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-70 ${
              course.price === 0 ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-primary-600 hover:bg-primary-700 text-white'
            }`}
          >
            {enrolling && <Loader2 className="w-4 h-4 animate-spin" />}
            {course.price === 0 ? '🎓 Enroll Free' : '🚀 Enroll Now'}
          </button>
        </div>
      </div>
      <div className="lg:hidden h-20" />
    </div>
  )
}
