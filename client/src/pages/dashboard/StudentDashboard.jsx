import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BookOpen, Trophy, Brain, Star, Clock,
  TrendingUp, Award, Play, ChevronRight,
  LayoutDashboard, Settings, Bell, CheckCircle,
  Target, Flame, Calendar, ArrowRight, Lock,
  BarChart2, User, GraduationCap, Zap, Heart,
  ShoppingBag, Edit3, Save, X, Plus, Trash2,
  Download, Share2
} from 'lucide-react'
import { fetchCourses } from '../../utils/courseData'
import {useApi} from '../../utils/api'


const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } }
}

const sidebarLinks = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'purchases', label: 'Purchases', icon: ShoppingBag },
  { id: 'career', label: 'Career Path', icon: Target },
  { id: 'quiz', label: 'Quiz History', icon: Brain },
  { id: 'recommended', label: 'Recommended', icon: Star },
  { id: 'activity', label: 'Activity Feed', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: User },
]

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-2xl font-black text-gray-900">{value}</span>
      </div>
      <p className="font-semibold text-gray-700 text-sm">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </motion.div>
  )
}

function ProgressBar({ value, color = 'bg-primary-500' }) {
  return (
    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
        className={`h-full rounded-full ${color}`}
      />
    </div>
  )
}

export default function StudentDashboard() {
  const { user, isSignedIn, isLoaded } = useUser()
  const api = useApi()
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [enrollments, setEnrollments] = useState([])
  const [activities, setActivities] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [purchases, setPurchases] = useState([])
  const [quizzes, setQuizzes] = useState([])
  const [profile, setProfile] = useState({ name: '', bio: '', phone: '', linkedin: '', interests: [] })
  const [profileForm, setProfileForm] = useState({})
  const [editingProfile, setEditingProfile] = useState(false)
  const [interestInput, setInterestInput] = useState('')
  const [progressUpdating, setProgressUpdating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showNotifications, setShowNotifications] = useState(false)
  const [coursesData, setCoursesData] = useState([])
  const safeCourses = Array.isArray(coursesData) ? coursesData : []
  useEffect(() => {
  const loadCourses = async () => {
    try {
      const data = await fetchCourses()
      setCoursesData(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("Courses fetch error:", err)
      setCoursesData([])
    }
  }

  loadCourses()
}, [])

  useEffect(() => {
  if (!isLoaded || !isSignedIn) return

  fetchAll()
}, [isLoaded, isSignedIn])

  const fetchAll = async () => {
    setDataLoading(true)
    try {
      await api.post('/api/users/sync').catch(() => {})
      const [enrollRes, wishRes, payRes, profileRes, actRes, quizRes] = await Promise.all([
        api.get('/api/enrollments').catch(() => ({ data: [] })),
        api.get('/api/users/wishlist').catch(() => ({ data: { courseIds: [] } })),
        api.get('/api/payments/history').catch(() => ({ data: [] })),
        api.get('/api/users/profile').catch(() => ({ data: { name: '', bio: '', phone: '', linkedin: '', interests: [] } })),
        api.get('/api/activities').catch(() => ({ data: [] })),
        api.get('/api/quiz/history').catch(() => ({ data: [] })),
      ])
      setEnrollments(enrollRes.data || [])
      setActivities(actRes.data || [])
      setWishlist(wishRes.data?.courseIds || [])
      setPurchases(payRes.data || [])
      setQuizzes(quizRes.data || [])
      const profileData = profileRes.data || { name: '', bio: '', phone: '', linkedin: '', interests: [] }
      setProfile(profileData)
      setProfileForm(profileData)
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    }
    setDataLoading(false)
  }

  const handleToggleLecture = async (course, lectureTitle) => {
    setProgressUpdating(true)
    const allLectures = course.curriculum.flatMap(ch => ch.items)
    try {
      const res = await api.post('/api/enrollments/progress', {
        courseId: String(course._id || course.id),
        lectureTitle,
        totalLectures: allLectures.length,
      })
      setEnrollments(prev => prev.map(e => String(e.courseId) === String(course._id || course.id) ? res.data : e))
    } catch (err) {
      console.error(err)
    }
    setProgressUpdating(false)
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const res = await api.put('/api/users/profile', profileForm)
      setProfile(res.data)
      setEditingProfile(false)
    } catch (err) {
      console.error(err)
    }
    setSaving(false)
  }

  const handleRemoveWishlist = async (courseId) => {
    try {
      const res = await api.post('/api/users/wishlist/toggle', { courseId })
      setWishlist(res.data?.courseIds || [])
    } catch (err) {
      console.error(err)
    }
  }

  const addInterest = () => {
    if (!interestInput.trim()) return
    setProfileForm(prev => ({ ...prev, interests: [...(prev.interests || []), interestInput.trim()] }))
    setInterestInput('')
  }

  const removeInterest = (i) => {
    setProfileForm(prev => ({ ...prev, interests: prev.interests.filter((_, idx) => idx !== i) }))
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Sign in Required</h2>
          <p className="text-gray-500 mb-4">Please sign in to view your dashboard</p>
          <Link to="/" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-colors">
            Go Home
          </Link>
        </div>
      </div>
    )
  }

  const enrolledCourses = enrollments.map(e => ({
  enrollment: e,
  course: safeCourses.find(c => String(c._id) === String(e.courseId) || String(c.id) === String(e.courseId))
})).filter(x => x.course)
  const completedCourses = enrolledCourses.filter(x => x.enrollment.progress === 100)
  const inProgressCourses = enrolledCourses.filter(x => x.enrollment.progress < 100)
  

const wishlistCourses = safeCourses.filter(c => wishlist.some(wid => String(wid) === String(c._id) || String(wid) === String(c.id)))
const recommended = safeCourses
  .filter(c => !enrollments.find(e => String(e.courseId) === String(c._id) || String(e.courseId) === String(c.id)))
  .slice(0, 3)
  const totalProgress = enrolledCourses.length > 0
    ? Math.round(enrolledCourses.reduce((sum, x) => sum + (x.enrollment.progress || 0), 0) / enrolledCourses.length)
    : 0

  const activityFeed = activities.map(a => ({
    icon: a.icon || '📌', text: a.title, time: new Date(a.createdAt).toLocaleDateString(), color: 'bg-blue-50 text-blue-600'
  }))
  const renderContent = () => {
    if (dataLoading) {
      return (
        <div className="flex items-center justify-center py-24">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400 text-sm">Loading your data...</p>
          </div>
        </div>
      )
    }

    switch (activeTab) {
      case 'overview':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}
              className="relative bg-gradient-to-br from-primary-700 via-primary-600 to-blue-500 rounded-2xl p-6 overflow-hidden">
              <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute right-8 bottom-0 w-32 h-32 bg-white/5 rounded-full translate-y-1/2" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <img src={user.imageUrl} alt={user.fullName} className="w-12 h-12 rounded-full border-2 border-white/40 object-cover" />
                  <div>
                    <p className="text-blue-200 text-sm">Welcome back 👋</p>
                    <h2 className="text-xl font-bold text-white">{user.fullName}</h2>
                  </div>
                </div>
                <p className="text-blue-100 text-sm mb-4 max-w-md">
                  You're making great progress! Keep up the momentum — you're {totalProgress}% through your enrolled courses.
                </p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
                    <BookOpen className="w-4 h-4 text-blue-300" />
                    <span className="text-white text-sm font-semibold">{enrolledCourses.length} Courses</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-3 py-1.5">
                    <Award className="w-4 h-4 text-yellow-300" />
                    <span className="text-white text-sm font-semibold">{completedCourses.length} Completed</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={BookOpen} label="Enrolled Courses" value={enrolledCourses.length} sub="Active learning" color="bg-blue-50 text-blue-600" />
              <StatCard icon={TrendingUp} label="Avg Progress" value={`${totalProgress}%`} sub="Keep going!" color="bg-purple-50 text-purple-600" />
              <StatCard icon={Award} label="Certificates" value={completedCourses.length} sub="Earned so far" color="bg-green-50 text-green-600" />
              <StatCard icon={Heart} label="Wishlisted" value={wishlist.length} sub="Saved courses" color="bg-pink-50 text-pink-600" />
            </motion.div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 text-lg">Continue Learning</h3>
                <button onClick={() => setActiveTab('courses')} className="text-primary-600 text-sm font-semibold hover:text-primary-700 flex items-center gap-1">
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {enrolledCourses.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No courses yet. <Link to="/courses" className="text-primary-600 font-semibold">Browse courses</Link></p>
                </div>
              ) : (
                <div className="space-y-4">
                  {enrolledCourses.slice(0, 3).map(({ enrollment, course }, idx) => (
                    <div key={course._id || course.id || idx} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors group">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${course.thumbnail} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white font-black text-lg opacity-80">{course.category[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{course.title}</p>
                        <p className="text-xs text-gray-500 mb-1.5">{course.instructor}</p>
                        <div className="flex items-center gap-2">
                          <ProgressBar value={enrollment.progress} color={enrollment.progress === 100 ? 'bg-green-500' : 'bg-primary-500'} />
                          <span className="text-xs font-bold text-gray-600 flex-shrink-0">{enrollment.progress}%</span>
                        </div>
                      </div>
                      <Link to={`/courses/${course._id || course.id}`}
                        className="flex-shrink-0 w-9 h-9 bg-primary-50 rounded-full flex items-center justify-center group-hover:bg-primary-600 transition-colors">
                        <Play className="w-4 h-4 text-primary-600 group-hover:text-white transition-colors" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900 text-lg">Recent Activity</h3>
                <button onClick={() => setActiveTab('activity')} className="text-primary-600 text-sm font-semibold hover:text-primary-700 flex items-center gap-1">
                  View All <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {activityFeed.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-6">No activity yet. Start learning!</p>
              ) : (
                <div className="space-y-3">
                  {activityFeed.slice(0, 4).map((item, i) => (
                    <div key={`${item.text}-${i}`} className="flex items-start gap-3">
                      <span className={`text-lg w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${item.color}`}>
                        {item.icon}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700">{item.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )

      case 'courses':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-4">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">My Enrolled Courses</h2>
              <span className="text-sm text-gray-500">{enrolledCourses.length} courses</span>
            </motion.div>
            {enrolledCourses.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">No courses yet</h3>
                <p className="text-gray-500 text-sm mb-4">Start your learning journey today!</p>
                <Link to="/courses" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-colors inline-flex items-center gap-2">
                  Browse Courses <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ) : (
              enrolledCourses.map(({ enrollment, course }, idx) => {
                const completed = enrollment.progress === 100
                return (
                  <motion.div key={course._id || course.id || idx} variants={fadeUp}
                    className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${course.thumbnail} flex items-center justify-center flex-shrink-0`}>
                        <span className="text-white font-black text-2xl opacity-80">{course.category[0]}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 text-sm leading-tight">{course.title}</h3>
                          {completed && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />}
                        </div>
                        <p className="text-xs text-gray-500 mb-1">{course.instructor}</p>
                        <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.totalHours}h</span>
                          <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{course.totalLectures} lectures</span>
                          <span className={`px-2 py-0.5 rounded-full font-medium ${completed ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700'}`}>
                            {completed ? 'Completed' : 'In Progress'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex-1">
                            <ProgressBar value={enrollment.progress} color={completed ? 'bg-green-500' : 'bg-primary-500'} />
                          </div>
                          <span className="text-xs font-bold text-gray-700 flex-shrink-0">{enrollment.progress}%</span>
                        </div>
                      </div>
                      <Link to={`/courses/${course._id || course.id}`}
                        className="flex-shrink-0 bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-700 transition-colors flex items-center gap-1.5">
                        <Play className="w-3 h-3" />
                        {completed ? 'Review' : 'Continue'}
                      </Link>
                    </div>
                  </motion.div>
                )
              })
            )}
          </motion.div>
        )

      case 'progress':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}>
              <h2 className="text-xl font-bold text-gray-900 mb-5">Learning Progress</h2>
            </motion.div>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard icon={Target} label="Completed" value={completedCourses.length} color="bg-green-50 text-green-600" />
              <StatCard icon={TrendingUp} label="In Progress" value={inProgressCourses.length} color="bg-blue-50 text-blue-600" />
              <StatCard icon={Clock} label="Total Hours" value={`${enrolledCourses.reduce((s, x) => s + x.course.totalHours, 0)}h`} color="bg-purple-50 text-purple-600" />
            </motion.div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-5">Course Progress — Mark Lectures Complete</h3>
              {enrolledCourses.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-8">Enroll in courses to track progress</p>
              ) : (
                <div className="space-y-4">
                  {enrolledCourses.map(({ enrollment, course }) => {
                    const colors = ['bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500']
                    const color = colors[(course.id || 0) % colors.length]
                    const isSelected = selectedCourse?.id === course.id
                    const allLectures = (course.curriculum || []).flatMap(ch => ch.items || [])
                    return (
                      <div key={course._id || course.id || `cp-${course.title}`} className="border border-gray-100 rounded-xl overflow-hidden">
                        <div
                          className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => setSelectedCourse(isSelected ? null : course)}
                        >
                          <div className="flex-1 min-w-0 mr-4">
                            <div className="flex items-center justify-between mb-1.5">
                              <p className="text-sm font-semibold text-gray-800 truncate max-w-xs">{course.title}</p>
                              <span className="text-sm font-bold text-gray-700 flex-shrink-0 ml-2">{enrollment.progress}%</span>
                            </div>
                            <ProgressBar value={enrollment.progress} color={color} />
                            <p className="text-xs text-gray-400 mt-1">{enrollment.completedLectures?.length || 0} / {allLectures.length} lectures completed</p>
                          </div>
                          <ChevronRight className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                        </div>
                        {isSelected && (
                          <div className="border-t border-gray-100 p-4 bg-gray-50">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Mark lectures as complete</p>
                            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                              {(course.curriculum || []).map((chapter, ci) => (
                                <div key={ci}>
                                  <p className="text-xs font-bold text-gray-700 mb-1.5 mt-2">{chapter.chapter}</p>
                                  {(chapter.items || []).map((item, ii) => {
                                    const done = enrollment.completedLectures?.includes(item)
                                    return (
                                      <div key={ii}
                                        onClick={() => !progressUpdating && handleToggleLecture(course, item)}
                                        className={`flex items-center gap-3 p-2.5 rounded-xl mb-1 cursor-pointer transition-all border ${
                                          done ? 'bg-green-50 border-green-200' : 'bg-white border-gray-100 hover:border-primary-200'
                                        } ${progressUpdating ? 'opacity-50 cursor-not-allowed' : ''}`}
                                      >
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${done ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                                          {done && <CheckCircle className="w-3 h-3 text-white" />}
                                        </div>
                                        <span className={`text-sm flex-1 ${done ? 'text-green-700 line-through' : 'text-gray-700'}`}>{item}</span>
                                      </div>
                                    )
                                  })}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </motion.div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">Weekly Learning Activity</h3>
              <div className="flex items-end gap-2 h-32">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                  const heights = [60, 40, 80, 55, 90, 70, 45]
                  return (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${heights[i]}%` }}
                        transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
                        className="w-full bg-primary-500 rounded-t-lg min-h-[4px]"
                        style={{ height: `${heights[i]}%` }}
                      />
                      <span className="text-xs text-gray-400">{day}</span>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'certificates':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Certificates Earned</h2>
              <span className="text-sm text-gray-500">{completedCourses.length} certificates</span>
            </motion.div>
            {completedCourses.length === 0 && (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <Award className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-bold text-gray-600 mb-1">No certificates yet</h3>
                <p className="text-gray-400 text-sm">Complete a course 100% to earn your certificate</p>
              </motion.div>
            )}
            {completedCourses.map(({ course, enrollment }) => (
              <motion.div key={course._id || course.id} variants={fadeUp}
                className="bg-white rounded-2xl border-2 border-dashed border-yellow-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                <div className={`h-2 bg-gradient-to-r ${course.thumbnail}`} />
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 bg-yellow-50 rounded-xl flex items-center justify-center border-2 border-yellow-200 flex-shrink-0">
                        <GraduationCap className="w-7 h-7 text-yellow-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 mb-1">{course.title}</h3>
                        <p className="text-gray-500 text-sm mb-1">Instructor: {course.instructor}</p>
                        <p className="text-gray-400 text-xs mb-2">Completed: {new Date(enrollment.updatedAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
                        <p className="text-xs font-mono text-gray-400 bg-gray-50 px-2 py-1 rounded border border-gray-200 inline-block">
                          ID: NS-{course.category.slice(0, 2).toUpperCase()}-{new Date().getFullYear()}-{String(course.id).padStart(3, '0')}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button className="bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-700 transition-colors flex items-center gap-1.5">
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                      <button className="border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5" /> Share
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            {inProgressCourses.map(({ course, enrollment }) => (
              <motion.div key={course._id || course.id} variants={fadeUp}
                className="bg-gray-50 rounded-2xl border border-gray-200 p-5 flex items-center gap-4 opacity-60">
                <Lock className="w-8 h-8 text-gray-400 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-700 text-sm">{course.title}</h3>
                  <p className="text-xs text-gray-400">Complete the course to earn this certificate</p>
                  <div className="mt-2 flex items-center gap-2">
                    <ProgressBar value={enrollment.progress} />
                    <span className="text-xs text-gray-500">{enrollment.progress}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )

      case 'wishlist':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">My Wishlist</h2>
              <span className="text-sm text-gray-500">{wishlistCourses.length} saved</span>
            </motion.div>
            {wishlistCourses.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">Wishlist is empty</h3>
                <p className="text-gray-500 text-sm mb-4">Save courses you want to take later</p>
                <Link to="/courses" className="bg-primary-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-primary-700 transition-colors inline-flex items-center gap-2">
                  Browse Courses <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            ) : (
              wishlistCourses.map((course, wIdx) => (
                <motion.div key={course._id || course.id || wIdx} variants={fadeUp}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${course.thumbnail} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-black text-xl opacity-80">{course.category[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="font-bold text-gray-900 text-sm truncate">{course.title}</h3>
                        <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">{course.badge}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{course.instructor}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{course.rating}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.totalHours}h</span>
                        <span className="font-bold text-gray-800">{course.price === 0 ? '🆓 Free' : `₹${course.price}`}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link to={`/courses/${course._id || course.id}`}
                        className="bg-primary-50 text-primary-700 border border-primary-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-600 hover:text-white hover:border-primary-600 transition-all duration-300 flex items-center gap-1.5">
                        Enroll <ArrowRight className="w-3 h-3" />
                      </Link>
                      <button
                        onClick={() => handleRemoveWishlist(course._id || course.id)}
                        className="border border-red-100 text-red-400 px-4 py-2 rounded-xl text-xs font-semibold hover:bg-red-50 transition-colors flex items-center gap-1.5">
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )

      case 'purchases':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Purchase History</h2>
              <span className="text-sm text-gray-500">{purchases.length} transactions</span>
            </motion.div>
            {purchases.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">No purchases yet</h3>
                <p className="text-gray-500 text-sm">Your payment history will appear here</p>
              </motion.div>
            ) : (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-100">
                      <tr>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Course</th>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Date</th>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Amount</th>
                        <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {purchases.map((p) => (
                        <tr key={p._id || p.stripeSessionId} className="hover:bg-gray-50 transition-colors">
                          <td className="px-5 py-4">
                            <p className="font-semibold text-gray-800 text-sm">{p.courseTitle}</p>
                            <p className="text-xs text-gray-400">ID: {p.stripeSessionId?.slice(-8) || 'FREE'}</p>
                          </td>
                          <td className="px-5 py-4 text-sm text-gray-600">
                            {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </td>
                          <td className="px-5 py-4 text-sm font-bold text-gray-900">₹{p.amount}</td>
                          <td className="px-5 py-4">
                            <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full capitalize">{p.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </motion.div>
        )

      case 'career': {
        const categories = [...new Set(enrolledCourses.map(e => e.course.category))].filter(Boolean)
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Career Roadmap</h2>
                <p className="text-sm text-gray-500">Your planned path to mastering new skills</p>
              </div>
            </motion.div>
            
            {enrolledCourses.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <Target className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-bold text-gray-600 mb-1">Begin your journey</h3>
                <p className="text-gray-400 text-sm mb-4">Enroll in your first course to track your career path.</p>
                <Link to="/courses" className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-primary-700 transition-colors inline-block">
                  Find a Career Track
                </Link>
              </motion.div>
            ) : (
              <div className="relative border-l-2 border-gray-100 ml-6 space-y-8 pb-4">
                {enrolledCourses.map(({ course, enrollment }, idx) => {
                  const done = enrollment.progress === 100
                  const isStarted = enrollment.progress > 0
                  return (
                    <motion.div key={course._id || course.id || idx} variants={fadeUp} className="relative pl-8">
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-white ${done ? 'border-green-500 bg-green-500' : isStarted ? 'border-primary-500' : 'border-gray-200'}`}>
                         {done && <CheckCircle className="w-full h-full text-white absolute -inset-0.5" />}
                      </div>
                      <div className={`bg-white rounded-2xl p-5 border shadow-sm transition-all ${done ? 'border-green-100 hover:border-green-200' : 'border-gray-100 hover:border-primary-200'}`}>
                        <div className="flex gap-4 items-center">
                          <div className={`w-14 h-14 rounded-xl flex items-center justify-center font-black text-xl text-white ${course.thumbnail || 'bg-gradient-to-br from-blue-400 to-indigo-500'}`}>
                            {course.category[0] || 'C'}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between mb-1">
                              <h3 className="font-bold text-gray-800 text-sm">{course.title}</h3>
                              <span className="text-xs font-bold text-gray-500">{enrollment.progress}%</span>
                            </div>
                            <p className="text-xs text-gray-400 mb-2">Track: {course.category} • Level: {course.level}</p>
                            <ProgressBar value={enrollment.progress} color={done ? 'bg-green-500' : 'bg-primary-500'} />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
                <motion.div variants={fadeUp} className="relative pl-8 pt-4">
                   <div className="absolute -left-[9px] top-6 w-4 h-4 rounded-full border-2 border-dashed border-gray-300 bg-white" />
                   <div className="bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-5 text-center text-sm text-gray-500 font-medium h-full flex flex-col items-center justify-center">
                     <Target className="w-6 h-6 text-gray-300 mb-2" />
                     More specialized modules coming soon...
                   </div>
                </motion.div>
              </div>
            )}
          </motion.div>
        )
      }

      case 'quiz':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Quiz History</h2>
              <Link to="/quiz" className="bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-700 transition-colors flex items-center gap-1.5">
                <Brain className="w-4 h-4" /> Take Quiz
              </Link>
            </motion.div>
            {quizzes.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-10 text-center border border-gray-100">
                <Brain className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <h3 className="font-bold text-gray-600 mb-1">No quizzes taken yet</h3>
                <p className="text-gray-400 text-sm">Your quiz history will appear here once you take a quiz.</p>
              </motion.div>
            ) : (
               <div className="grid gap-4 md:grid-cols-2">
                 {quizzes.map((quiz) => (
                   <motion.div key={quiz._id || quiz.id} variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex items-center justify-between">
                     <div>
                       <div className="flex items-center gap-2 mb-1">
                         <span className="text-xl">{quiz.badge ? quiz.badge.split(' ')[0] : '🎯'}</span>
                         <h3 className="font-bold text-gray-900">{quiz.category}</h3>
                       </div>
                       <p className="text-sm text-gray-500">{new Date(quiz.createdAt).toLocaleDateString()} • {quiz.timeTaken}s</p>
                     </div>
                     <div className="text-right flex flex-col justify-center">
                       <p className="text-2xl font-black text-primary-600">{quiz.percentage}%</p>
                       <p className="text-xs text-gray-400 font-medium">{quiz.score}/{quiz.total} correct</p>
                     </div>
                   </motion.div>
                 ))}
               </div>
            )}
          </motion.div>
        )

      case 'recommended':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Recommended For You</h2>
              <p className="text-gray-500 text-sm">Based on your learning history</p>
            </motion.div>
            <div className="space-y-4">
              {recommended.map((course) => (
                <motion.div key={course.id} variants={fadeUp}
                  className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${course.thumbnail} flex items-center justify-center flex-shrink-0`}>
                      <span className="text-white font-black text-xl opacity-80">{course.category[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                        <h3 className="font-bold text-gray-900 text-sm truncate">{course.title}</h3>
                        <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">{course.badge}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{course.instructor}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{course.rating}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{course.totalHours}h</span>
                        <span className="font-bold text-gray-800">{course.price === 0 ? '🆓 Free' : `₹${course.price}`}</span>
                      </div>
                    </div>
                    <Link to={`/courses/${course.id}`}
                      className="flex-shrink-0 bg-primary-50 text-primary-700 border border-primary-200 px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-600 hover:text-white hover:border-primary-600 transition-all duration-300 flex items-center gap-1.5">
                      View <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )

      case 'activity':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-4">
            <motion.div variants={fadeUp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Activity Feed</h2>
              <p className="text-gray-500 text-sm">Your recent learning activity</p>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {activityFeed.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No activity yet. Start learning!</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {activityFeed.map((item, i) => (
                    <motion.div key={i} variants={fadeUp}
                      className="flex items-start gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                      <span className={`text-base w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border ${item.color}`}>
                        {item.icon}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm text-gray-700 font-medium">{item.text}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{item.time}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )

      case 'profile':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Profile Settings</h2>
              {!editingProfile ? (
                <button onClick={() => setEditingProfile(true)}
                  className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors">
                  <Edit3 className="w-4 h-4" /> Edit Profile
                </button>
              ) : (
                <div className="flex gap-2">
                  <button onClick={() => setEditingProfile(false)}
                    className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
                    <X className="w-4 h-4" /> Cancel
                  </button>
                  <button onClick={handleSaveProfile} disabled={saving}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-60">
                    <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <img src={user?.imageUrl} alt={user?.fullName} className="w-16 h-16 rounded-2xl object-cover border-2 border-primary-100" />
                <div>
                  <h3 className="font-bold text-gray-900">{user?.fullName}</h3>
                  <p className="text-sm text-gray-500">{user?.primaryEmailAddress?.emailAddress}</p>
                  <span className="text-xs bg-primary-100 text-primary-700 font-semibold px-2 py-0.5 rounded-full mt-1 inline-block">Student</span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: 'Display Name', key: 'name', placeholder: 'Your full name' },
                  { label: 'Phone', key: 'phone', placeholder: '+91 XXXXX XXXXX' },
                  { label: 'LinkedIn URL', key: 'linkedin', placeholder: 'linkedin.com/in/yourprofile' },
                ].map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">{label}</label>
                    {editingProfile ? (
                      <input
                        value={profileForm[key] || ''}
                        onChange={e => setProfileForm(prev => ({ ...prev, [key]: e.target.value }))}
                        placeholder={placeholder}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      />
                    ) : (
                      <p className="text-gray-800 text-sm py-2">{profile[key] || <span className="text-gray-300 italic">Not set</span>}</p>
                    )}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Bio</label>
                  {editingProfile ? (
                    <textarea
                      value={profileForm.bio || ''}
                      onChange={e => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell us about yourself..."
                      rows={3}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                    />
                  ) : (
                    <p className="text-gray-800 text-sm py-2">{profile.bio || <span className="text-gray-300 italic">No bio added</span>}</p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 block">Interests</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {(editingProfile ? profileForm.interests : profile.interests || []).map((interest, i) => (
                      <span key={i} className="flex items-center gap-1 bg-primary-50 text-primary-700 text-xs font-semibold px-3 py-1.5 rounded-full">
                        {interest}
                        {editingProfile && (
                          <button onClick={() => removeInterest(i)} className="ml-1 hover:text-red-500">
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                  {editingProfile && (
                    <div className="flex gap-2">
                      <input
                        value={interestInput}
                        onChange={e => setInterestInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addInterest()}
                        placeholder="Add interest (e.g. Python, Design)"
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      />
                      <button onClick={addInterest} className="bg-primary-600 text-white px-3 py-2 rounded-xl hover:bg-primary-700 transition-colors">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-7">
          <aside className="hidden lg:flex flex-col w-60 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-5 border-b border-gray-100 bg-gradient-to-br from-primary-50 to-blue-50">
                <div className="flex items-center gap-3">
                  <img src={user.imageUrl} alt={user.fullName} className="w-10 h-10 rounded-full border-2 border-primary-200 object-cover" />
                  <div className="min-w-0">
                    <p className="font-bold text-gray-900 text-sm truncate">{user.firstName}</p>
                    <p className="text-xs text-primary-600 font-medium">Student</p>
                  </div>
                </div>
              </div>
              <nav className="p-3">
                {sidebarLinks.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-0.5 text-left ${
                      activeTab === id ? 'bg-primary-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                    }`}>
                    <motion.div whileHover={{ scale: 1.2 }} transition={{ type: 'spring', stiffness: 400 }}>
                      <Icon className="w-4 h-4 flex-shrink-0" />
                    </motion.div>
                    {label}
                    {activeTab === id && (
                      <motion.div layoutId="sidebarActive" className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />
                    )}
                  </button>
                ))}
              </nav>
              <div className="p-3 border-t border-gray-100">
                <Link to="/courses"
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary-50 text-primary-700 rounded-xl text-sm font-bold hover:bg-primary-100 transition-colors">
                  <BookOpen className="w-4 h-4" /> Browse Courses
                </Link>
              </div>
            </div>
          </aside>

          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-2">
            <div className="flex justify-around">
              {sidebarLinks.slice(0, 5).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors ${activeTab === id ? 'text-primary-600' : 'text-gray-400'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 min-w-0 pb-20 lg:pb-0">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-black text-gray-900">
                  {sidebarLinks.find(l => l.id === activeTab)?.label}
                </h1>
                <p className="text-gray-500 text-sm">Student Dashboard</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button 
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:text-primary-600 hover:border-primary-200 transition-colors cursor-pointer"
                  >
                    <Bell className="w-5 h-5" />
                    {activities.length > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                    )}
                  </button>
                  {/* Notification Dropdown */}
                  {showNotifications && (
                    <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl border border-gray-200 shadow-2xl z-50 overflow-hidden">
                      <div className="p-4 border-b border-gray-100 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-gray-900 text-sm">Notifications</h4>
                          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-semibold">
                            {activities.length} new
                          </span>
                        </div>
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {activities.length === 0 ? (
                          <div className="p-6 text-center">
                            <Bell className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                            <p className="text-gray-400 text-xs">No notifications yet</p>
                          </div>
                        ) : (
                          activities.slice(0, 8).map((a, idx) => (
                            <div key={a._id || idx} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer">
                              <div className="flex items-start gap-3">
                                <span className="text-lg flex-shrink-0">{a.icon || '📌'}</span>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-gray-800 font-medium truncate">{a.title}</p>
                                  <p className="text-xs text-gray-400 mt-0.5">
                                    {new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      {activities.length > 0 && (
                        <div className="p-3 border-t border-gray-100 bg-gray-50">
                          <button 
                            onClick={() => { setActiveTab('activity'); setShowNotifications(false) }}
                            className="w-full text-center text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors"
                          >
                            View All Activity →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <Link to="/courses" className="hidden sm:flex items-center gap-2 bg-primary-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-primary-700 transition-colors">
                  <BookOpen className="w-4 h-4" /> Explore
                </Link>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  )
}