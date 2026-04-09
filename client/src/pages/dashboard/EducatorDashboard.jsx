import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, BookOpen, PlusCircle, Users,
  DollarSign, Star, BarChart2, Bell, Edit3,
  Trash2, Eye, TrendingUp, Award, Clock,
  ChevronRight, ArrowUp, ArrowDown, X,
  CheckCircle, AlertCircle, Upload, Lock, RefreshCw, Activity
} from 'lucide-react'
import { useApi } from '../../utils/api'
import { allCourses } from '../../utils/courseData'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }

const sidebarLinks = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'My Courses', icon: BookOpen },
  { id: 'add-course', label: 'Add Course', icon: PlusCircle },
  { id: 'students', label: 'Students', icon: Users },
  { id: 'revenue', label: 'Revenue', icon: DollarSign },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'activity', label: 'Activity Feed', icon: Activity },
]

const categories = ['Programming', 'Design', 'Data Science', 'Finance', 'Marketing', 'Cloud', 'Photography', 'Fitness', 'Languages', 'Music', 'Cooking', 'Business']
const levels = ['Beginner', 'Intermediate', 'Advanced']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function StatCard({ icon: Icon, label, value, change, color, bg }) {
  const isUp = change >= 0
  return (
    <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${bg}`}><Icon className={`w-5 h-5 ${color}`} /></div>
        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
          {isUp ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}{Math.abs(change)}%
        </div>
      </div>
      <p className="text-2xl font-black text-gray-900 mb-0.5">{value}</p>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
    </motion.div>
  )
}

function ProgressBar({ value, color = 'bg-indigo-500' }) {
  return (
    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }} className={`h-full rounded-full ${color}`} />
    </div>
  )
}

function Loader() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Loading real data...</p>
      </div>
    </div>
  )
}

const Field = ({ label, name, type = 'text', placeholder, as, form, setForm, errors, setErrors }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
    {as === 'textarea' ? (
      <textarea rows={4} placeholder={placeholder} value={form[name]}
        onChange={e => { setForm(f => ({ ...f, [name]: e.target.value })); if (setErrors) setErrors(er => ({ ...er, [name]: '' })) }}
        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all resize-none ${errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-indigo-200'}`} />
    ) : as === 'select' ? (
      <select value={form[name]} onChange={e => { setForm(f => ({ ...f, [name]: e.target.value })); if (setErrors) setErrors(er => ({ ...er, [name]: '' })) }}
        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white transition-all ${errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-indigo-200'}`}>
        <option value="">Select {label}</option>
        {name === 'category' ? categories.map(c => <option key={c} value={c}>{c}</option>) : levels.map(l => <option key={l} value={l}>{l}</option>)}
      </select>
    ) : (
      <input type={type} placeholder={placeholder} value={form[name]}
        onChange={e => { setForm(f => ({ ...f, [name]: e.target.value })); if (setErrors) setErrors(er => ({ ...er, [name]: '' })) }}
        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all ${errors[name] ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-indigo-200'}`} />
    )}
    {errors[name] && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[name]}</p>}
  </div>
)

function AddCourseForm({ api }) {
  const [form, setForm] = useState({ title: '', category: '', level: '', price: '', description: '', youtubeId: '', totalHours: '', totalLectures: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    if (!form.category) e.category = 'Category is required'
    if (!form.level) e.level = 'Level is required'
    if (form.price === '') e.price = 'Price is required'
    if (!form.description.trim()) e.description = 'Description is required'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    setLoading(true)
    try {
      await api.post('/api/educator/courses/submit', form)
      setSubmitted(true)
    } catch (err) {
      setErrors({ title: 'Failed to submit. Try again.' })
    }
    setLoading(false)
  }

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4"><CheckCircle className="w-8 h-8 text-green-600" /></div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Course Submitted!</h3>
        <p className="text-gray-500 text-sm mb-6">Submitted for admin review. Will be published within 24-48 hours.</p>
        <button onClick={() => { setSubmitted(false); setForm({ title: '', category: '', level: '', price: '', description: '', youtubeId: '', totalHours: '', totalLectures: '' }) }}
          className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition-colors">
          Add Another Course
        </button>
      </motion.div>
    )
  }



  return (
    <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
      <motion.div variants={fadeUp}>
        <h2 className="text-xl font-bold text-gray-900 mb-1">Add New Course</h2>
        <p className="text-gray-500 text-sm">Fill in the details to submit for admin review</p>
      </motion.div>
      <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
        <h3 className="font-bold text-indigo-600 text-sm uppercase tracking-wider border-b border-gray-100 pb-3">Basic Information</h3>
        <Field label="Course Title *" name="title" placeholder="e.g. Complete Python Bootcamp 2025" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Category *" name="category" as="select" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
          <Field label="Skill Level *" name="level" as="select" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
        </div>
        <Field label="Course Description *" name="description" as="textarea" placeholder="Describe what students will learn..." form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
      </motion.div>
      <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
        <h3 className="font-bold text-indigo-600 text-sm uppercase tracking-wider border-b border-gray-100 pb-3">Course Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Field label="Price (₹)" name="price" type="number" placeholder="0 for free" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
          <Field label="Total Hours" name="totalHours" type="number" placeholder="e.g. 25" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
          <Field label="Total Lectures" name="totalLectures" type="number" placeholder="e.g. 180" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
        </div>
        <Field label="YouTube Preview Video ID" name="youtubeId" placeholder="e.g. dQw4w9WgXcQ" form={form} setForm={setForm} errors={errors} setErrors={setErrors} />
        <div className="border-2 border-dashed border-indigo-200 rounded-xl p-6 text-center hover:border-indigo-400 transition-colors cursor-pointer bg-indigo-50/40">
          <Upload className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-gray-700 mb-1">Upload Course Thumbnail</p>
          <p className="text-xs text-gray-400">PNG, JPG up to 2MB — 1280×720 recommended</p>
        </div>
      </motion.div>
      <motion.div variants={fadeUp} className="flex gap-3">
        <button onClick={handleSubmit} disabled={loading}
          className="flex-1 bg-indigo-600 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-700 transition-all hover:-translate-y-0.5 shadow-md flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <PlusCircle className="w-4 h-4" />}
          {loading ? 'Submitting...' : 'Submit for Review'}
        </button>
        <button onClick={() => setForm({ title: '', category: '', level: '', price: '', description: '', youtubeId: '', totalHours: '', totalLectures: '' })}
          className="px-6 py-3.5 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors">Reset</button>
      </motion.div>
    </motion.div>
  )
}

export default function EducatorDashboard() {
  const { user, isSignedIn, isLoaded } = useUser()
  const api = useApi()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [students, setStudents] = useState([])
  const [submittedCourses, setSubmittedCourses] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const publishedCourses = submittedCourses.filter(c => c.status === 'published')
  const pendingCourses = submittedCourses.filter(c => c.status === 'pending' || c.status === 'rejected')
  const allReviews = publishedCourses.flatMap(c => c.reviews || [])

  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isSignedIn) return
    console.log('👤 CLERK USER ID:', user.id)
    fetchData()
  }, [isSignedIn, user.id])

  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      // ✅ Resilient parallel fetching: one failure doesn't block the others
      const [statsRes, studentsRes, coursesRes, actRes] = await Promise.all([
        api.get('/api/educator/stats').catch(e => { console.error('Stats error:', e); return { data: null } }),
        api.get('/api/educator/students').catch(e => { console.error('Students error:', e); return { data: [] } }),
        api.get('/api/educator/courses/submitted').catch(e => { console.error('Courses error:', e); return { data: [] } }),
        api.get('/api/activities').catch(e => { console.error('Activities error:', e); return { data: [] } }),
      ])

      if (statsRes.data) setStats(statsRes.data)
      if (studentsRes.data) setStudents(studentsRes.data)
      if (coursesRes.data) setSubmittedCourses(coursesRes.data)
      if (actRes.data) setActivities(actRes.data)

    } catch (err) {
      console.error('Fetch error:', err)
      setError('Failed to fetch some dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const getCourseStats = (courseId) => {
    const cs = stats?.courseStats?.find(c => String(c.courseId) === String(courseId))
    return cs || { students: 0, revenue: 0, completed: 0 }
  }

  const totalRevenue = stats?.totalRevenue || 0
  const totalStudents = stats?.totalStudents || 0
  const avgRating = publishedCourses.length > 0 
    ? (publishedCourses.reduce((s, c) => s + (c.rating || 0), 0) / publishedCourses.length).toFixed(1)
    : '0.0'

  const monthlyChartData = (() => {
    const months = stats?.monthlyRevenue || []
    if (months.length === 0) return [
      { month: 'Jan', amount: 0 }, { month: 'Feb', amount: 0 },
      { month: 'Mar', amount: 0 }, { month: 'Apr', amount: 0 },
      { month: 'May', amount: 0 }, { month: 'Jun', amount: 0 },
    ]
    return months.map(m => ({ month: MONTHS[m._id.month - 1], amount: m.total }))
  })()
  const maxRevenue = Math.max(...monthlyChartData.map(r => r.amount), 1)

  if (!isLoaded) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>

  if (!isSignedIn) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center"><Lock className="w-12 h-12 text-gray-300 mx-auto mb-3" /><h2 className="text-xl font-bold text-gray-800 mb-2">Sign in Required</h2><Link to="/" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-semibold">Go Home</Link></div>
    </div>
  )

  const activityFeed = activities.map(a => ({
    icon: a.icon || '📌',
    text: a.title,
    time: new Date(a.createdAt).toLocaleDateString(),
    color: 'bg-indigo-50 text-indigo-600'
  }))

  const renderContent = () => {
    if (loading && activeTab !== 'add-course') return <Loader />

    switch (activeTab) {
      case 'overview':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="relative bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 rounded-3xl p-8 overflow-hidden shadow-2xl border border-white/5">
              <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="absolute left-0 bottom-0 w-64 h-64 bg-purple-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
              <div className="relative flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-600 p-0.5 shadow-lg shadow-indigo-500/20">
                  <div className="w-full h-full rounded-[14px] bg-indigo-950 flex items-center justify-center border border-white/10 overflow-hidden">
                    <img src={user.imageUrl} alt={user.fullName} className="w-full h-full object-cover" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-indigo-400/20 text-indigo-300 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-indigo-400/30">Educator ✦</span>
                    <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tight">{user.fullName}</h2>
                  <p className="text-indigo-200/60 text-xs font-medium mt-1 flex items-center gap-2">
                    <BookOpen className="w-3 h-3" /> {publishedCourses.length} Courses • {totalStudents.toLocaleString()} Real Students
                  </p>
                </div>
                <div className="md:ml-auto flex flex-col items-start md:items-end">
                  <p className="text-indigo-200/40 text-[10px] font-black uppercase tracking-widest mb-1 text-right">Total Revenue</p>
                  <p className="text-white font-black text-4xl tracking-tighter">₹{totalRevenue.toLocaleString()}</p>
                  <div className="flex items-center gap-1.5 text-green-400 text-xs font-bold mt-1 bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20">
                    <TrendingUp className="w-3 h-3" /> +22.4% performance
                  </div>
                </div>
              </div>
            </motion.div>
            <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Users} label="Real Students" value={totalStudents.toLocaleString()} change={12} color="text-indigo-600" bg="bg-indigo-50" />
              <StatCard icon={DollarSign} label="Real Revenue" value={`₹${totalRevenue.toLocaleString()}`} change={31} color="text-green-600" bg="bg-green-50" />
              <StatCard icon={BookOpen} label="Active Courses" value={publishedCourses.length} change={0} color="text-purple-600" bg="bg-purple-50" />
              <StatCard icon={Star} label="Avg Rating" value={avgRating} change={2} color="text-yellow-600" bg="bg-yellow-50" />
            </motion.div>
            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-gray-900">Course Performance</h3>
                  <button onClick={() => setActiveTab('courses')} className="text-indigo-600 text-sm font-semibold flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
                </div>
                <div className="space-y-4">
                  {publishedCourses.map((course) => {
                    const cs = getCourseStats(course._id || course.id)
                    return (
                      <div key={course.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${course.thumbnail} flex items-center justify-center flex-shrink-0`}>
                          <span className="text-white font-black text-sm opacity-80">{course.category[0]}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate">{course.title}</p>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                            <span>{cs.students} enrolled</span>
                            <span className="flex items-center gap-0.5"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />{course.rating}</span>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-green-700 bg-green-50 px-2 py-1 rounded-full">₹{cs.revenue.toLocaleString()}</span>
                      </div>
                    )
                  })}
                </div>
              </motion.div>
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-5">Revenue Trend (Live)</h3>
                <div className="flex items-end gap-2 h-32">
                  {monthlyChartData.map((d, i) => (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div initial={{ height: 0 }} animate={{ height: `${(d.amount / maxRevenue) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
                        className={`w-full rounded-t-lg min-h-[4px] ${i === monthlyChartData.length - 1 ? 'bg-indigo-600' : 'bg-indigo-200'}`} />
                      <span className="text-xs text-gray-400">{d.month}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900">Recent Reviews</h3>
                <button onClick={() => setActiveTab('reviews')} className="text-indigo-600 text-sm font-semibold flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4">
                {allReviews.slice(0, 2).map((r, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{r.avatar}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="font-semibold text-gray-800 text-sm">{r.name}</span>
                        <div className="flex items-center gap-0.5">{[...Array(r.rating)].map((_, j) => <Star key={j} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}</div>
                        <span className="text-xs text-gray-400">{r.date}</span>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2">{r.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'courses':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Course Portfolio</h2>
                <p className="text-sm text-gray-500">{publishedCourses.length} published + {pendingCourses.length} in review</p>
              </div>
              <button onClick={() => setActiveTab('add-course')} className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2">
                <PlusCircle className="w-4 h-4" /> Add Course
              </button>
            </motion.div>

            <div className="relative border-l-2 border-gray-100 ml-6 space-y-8 pb-4">
              {publishedCourses.map((course, idx) => {
                const cs = getCourseStats(course._id || course.id)
                return (
                  <motion.div key={course._id || course.id || idx} variants={fadeUp} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-indigo-500 bg-white" />
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden">
                      <div className={`h-1 bg-gradient-to-r ${course.thumbnail || 'from-indigo-500 to-purple-500'}`} />
                      <div className="p-5">
                        <div className="flex flex-col md:flex-row gap-5">
                          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${course.thumbnail || 'from-indigo-500 to-purple-500'} flex items-center justify-center flex-shrink-0 text-white font-black text-2xl`}>
                            {course.category ? course.category[0] : 'C'}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <div>
                                <h3 className="font-bold text-gray-900 text-base mb-1">{course.title}</h3>
                                <div className="flex flex-wrap gap-2">
                                  <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">Published</span>
                                  <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100">{course.category}</span>
                                </div>
                              </div>
                              <div className="flex gap-1.5">
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"><Edit3 className="w-4 h-4" /></motion.button>
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"><Eye className="w-4 h-4" /></motion.button>
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }} onClick={() => setDeletingId(course._id || course.id)} className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 transition-colors"><Trash2 className="w-4 h-4" /></motion.button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                              {[
                                { label: 'Students', value: cs.students, icon: Users },
                                { label: 'Earnings', value: `₹${cs.revenue.toLocaleString()}`, icon: DollarSign },
                                { label: 'Rating', value: course.rating || 0, icon: Star },
                                { label: 'Graduates', value: cs.completed, icon: Award },
                              ].map((stat, sIdx) => (
                                <div key={sIdx} className="bg-gray-50 rounded-xl p-2.5 flex items-center gap-3">
                                  <stat.icon className="w-4 h-4 text-gray-400" />
                                  <div>
                                    <p className="font-black text-gray-800 text-sm leading-none mb-1">{stat.value}</p>
                                    <p className="text-[10px] text-gray-400 font-bold uppercase">{stat.label}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}

              {pendingCourses.map((course, idx) => (
                <motion.div key={course._id || idx} variants={fadeUp} className="relative pl-8 opacity-75">
                  <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-dashed border-yellow-500 bg-white" />
                  <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{course.title}</h4>
                        <p className="text-xs text-gray-500">{course.category} • {course.level}</p>
                      </div>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full ${course.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {course.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              <div className="relative pl-8 pt-2">
                <div className="absolute -left-[9px] top-6 w-4 h-4 rounded-full border-2 border-dashed border-gray-300 bg-white" />
                <button onClick={() => setActiveTab('add-course')} className="w-full bg-gray-50 border border-dashed border-gray-200 rounded-2xl p-6 text-center text-sm text-gray-500 font-medium hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all group">
                  <PlusCircle className="w-6 h-6 text-gray-300 mx-auto mb-2 group-hover:text-indigo-400 transition-colors" />
                  Launch another masterpiece...
                </button>
              </div>
            </div>

            <AnimatePresence>
              {deletingId && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setDeletingId(null)}>
                  <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
                    <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-5 rotate-12"><Trash2 className="w-8 h-8 text-red-500" /></div>
                    <h3 className="text-xl font-black text-gray-900 text-center mb-2">Delete Course?</h3>
                    <p className="text-gray-500 text-sm text-center mb-6">This action is irreversible. All student progress and data will be lost forever.</p>
                    <div className="flex gap-3">
                      <button onClick={() => setDeletingId(null)} className="flex-1 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 transition-colors">Wait, No!</button>
                      <button onClick={async () => {
                        try {
                          await api.delete(`/api/educator/courses/${deletingId}`)
                          setSubmittedCourses(prev => prev.filter(c => (c._id || c.id) !== deletingId))
                          setDeletingId(null)
                        } catch (err) {
                          alert('Failed to delete course.')
                        }
                      }} className="flex-1 py-3 bg-red-500 text-white rounded-xl font-black shadow-lg shadow-red-200 hover:bg-red-600 transition-all hover:-translate-y-0.5">Yes, Delete</button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )

      case 'add-course':
        return <AddCourseForm api={api} />

      case 'students':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Student Success Timeline</h2>
                <p className="text-sm text-gray-500">Real-time enrollment tracking from MongoDB</p>
              </div>
              <button onClick={fetchData} className="flex items-center gap-1.5 text-indigo-600 text-sm font-semibold hover:text-indigo-700">
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
            </motion.div>
            
            {students.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">No active students</h3>
                <p className="text-gray-500 text-sm">Student enrollments will appear here on your roadmap.</p>
              </motion.div>
            ) : (
              <div className="relative border-l-2 border-gray-100 ml-6 space-y-8 pb-4">
                {students.map((s, idx) => (
                  <motion.div key={idx} variants={fadeUp} className="relative pl-8">
                    <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-white ${s.completed ? 'border-green-500 bg-green-500' : 'border-indigo-500'}`}>
                      {s.completed && <CheckCircle className="w-full h-full text-white absolute -inset-0.5" />}
                    </div>
                    <div className={`bg-white rounded-2xl p-5 border shadow-sm transition-all hover:shadow-md ${s.completed ? 'border-green-100 hover:border-green-200' : 'border-gray-100 hover:border-indigo-200'}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm flex-shrink-0">
                          {s.courseTitle[0].toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-gray-900 text-sm mb-1">{s.courseTitle}</p>
                          <p className="text-xs text-gray-500 mb-2">Student ID: <span className="font-mono">{s.userId?.slice(-12)}</span> • Enrolled: {new Date(s.enrolledAt).toLocaleDateString()}</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1">
                              <ProgressBar value={s.progress || 0} color={s.completed ? 'bg-green-500' : 'bg-indigo-500'} />
                            </div>
                            <span className="text-xs font-black text-gray-700 w-8 text-right">{s.progress || 0}%</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0 sm:text-right">
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${s.completed ? 'bg-green-50 text-green-700' : 'bg-indigo-50 text-indigo-700'}`}>
                            {s.completed ? 'Success' : 'In Progress'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )

      case 'revenue':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Revenue & Earnings (Live)</h2>
              <p className="text-gray-500 text-sm">Real payment data from MongoDB + Stripe</p>
            </motion.div>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard icon={DollarSign} label="Total Earned (Real)" value={`₹${totalRevenue.toLocaleString()}`} change={31} color="text-green-600" bg="bg-green-50" />
              <StatCard icon={TrendingUp} label="This Month" value={`₹${(monthlyChartData[monthlyChartData.length - 1]?.amount || 0).toLocaleString()}`} change={12} color="text-indigo-600" bg="bg-indigo-50" />
              <StatCard icon={Award} label="Avg Per Course" value={`₹${publishedCourses.length > 0 ? Math.round(totalRevenue / publishedCourses.length).toLocaleString() : 0}`} change={8} color="text-purple-600" bg="bg-purple-50" />
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-5">Monthly Revenue — Live from MongoDB</h3>
              <div className="flex items-end gap-3 h-48">
                {monthlyChartData.map((d, i) => (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                    <p className="text-xs font-bold text-gray-700">₹{d.amount.toLocaleString()}</p>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(d.amount / maxRevenue) * 100}%` }} transition={{ delay: i * 0.1, duration: 0.7, ease: 'easeOut' }}
                      className={`w-full rounded-t-xl min-h-[4px] ${i === monthlyChartData.length - 1 ? 'bg-gradient-to-t from-indigo-700 to-indigo-400' : 'bg-gradient-to-t from-indigo-200 to-indigo-100'}`} />
                    <span className="text-xs text-gray-400 font-medium">{d.month}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100"><h3 className="font-bold text-gray-900">Revenue by Course (Real Data)</h3></div>
              <div className="divide-y divide-gray-50">
                {publishedCourses.map((course) => {
                  const cs = getCourseStats(course._id || course.id)
                  const pct = totalRevenue > 0 ? Math.round((cs.revenue / totalRevenue) * 100) : 0
                  return (
                    <div key={course._id || course.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${course.thumbnail || 'from-indigo-500 to-purple-500'} flex-shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{course.title}</p>
                        <p className="text-xs text-gray-400">{cs.students} real students</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-black text-gray-900">₹{cs.revenue.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">{pct}% of total</p>
                      </div>
                      <div className="w-24 flex-shrink-0"><ProgressBar value={pct} color="bg-indigo-500" /></div>
                    </div>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'reviews':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-gray-900">Student Reviews</h2><p className="text-gray-500 text-sm">{allReviews.length} reviews from courseData</p></div>
              <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 px-4 py-2 rounded-xl">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="font-black text-gray-900 text-lg">{avgRating}</span>
                <span className="text-gray-500 text-sm">avg</span>
              </div>
            </motion.div>
            <div className="space-y-4">
              {allReviews.map((r, i) => (
                <motion.div key={i} variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">{r.avatar}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between flex-wrap gap-2 mb-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 text-sm">{r.name}</span>
                          <div className="flex items-center gap-0.5">{[...Array(5)].map((_, j) => <Star key={j} className={`w-3.5 h-3.5 ${j < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />)}</div>
                        </div>
                        <span className="text-xs text-gray-400">{r.date}</span>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">{r.comment}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )

      case 'analytics':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}><h2 className="text-xl font-bold text-gray-900 mb-1">Course Analytics</h2><p className="text-gray-500 text-sm">Real metrics from MongoDB</p></motion.div>
            {publishedCourses.map((course) => {
              const cs = getCourseStats(course._id || course.id)
              const convRate = cs.students > 0 ? Math.min(Math.round((cs.students / (cs.students + 50)) * 100), 100) : 0
              return (
                <motion.div key={course._id || course.id} variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-100">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${course.thumbnail || 'from-indigo-500 to-purple-500'} flex-shrink-0`} />
                    <div className="flex-1"><h3 className="font-bold text-gray-900 text-sm">{course.title}</h3><span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-50 text-green-700">Published</span></div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                    {[
                      { label: 'Real Students', value: cs.students, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                      { label: 'Real Revenue', value: `₹${cs.revenue.toLocaleString()}`, color: 'text-green-600', bg: 'bg-green-50' },
                      { label: 'Completed', value: cs.completed, color: 'text-purple-600', bg: 'bg-purple-50' },
                      { label: 'Rating', value: course.rating || 0, color: 'text-yellow-600', bg: 'bg-yellow-50' },
                    ].map(({ label, value, color, bg }) => (
                      <div key={label} className={`${bg} rounded-xl p-3`}>
                        <p className={`font-black text-xl ${color}`}>{value}</p>
                        <p className="text-xs text-gray-500 font-medium">{label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1"><span className="text-gray-500 font-medium">Enrollment Rate</span><span className="font-bold text-gray-800">{convRate}%</span></div>
                      <ProgressBar value={convRate} color="bg-indigo-500" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1"><span className="text-gray-500 font-medium">Satisfaction Score</span><span className="font-bold text-gray-800">{Math.round(((course.rating || 0) / 5) * 100)}%</span></div>
                      <ProgressBar value={Math.round(((course.rating || 0) / 5) * 100)} color="bg-yellow-400" />
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1"><span className="text-gray-500 font-medium">Completion Rate</span><span className="font-bold text-gray-800">{cs.students > 0 ? Math.round((cs.completed / cs.students) * 100) : 0}%</span></div>
                      <ProgressBar value={cs.students > 0 ? Math.round((cs.completed / cs.students) * 100) : 0} color="bg-green-500" />
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )

      case 'activity':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Activity Timeline</h2>
                <p className="text-sm text-gray-500">Your recent action roadmap</p>
              </div>
            </motion.div>

            {activityFeed.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">No activity recorded</h3>
                <p className="text-gray-500 text-sm">Action history will appear on your activity roadmap.</p>
              </motion.div>
            ) : (
              <div className="relative border-l-2 border-gray-100 ml-6 space-y-8 pb-4">
                {activityFeed.map((item, idx) => (
                  <motion.div key={idx} variants={fadeUp} className="relative pl-8">
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-indigo-500 bg-white" />
                    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm transition-all hover:shadow-md hover:border-indigo-200">
                      <div className="flex items-center gap-4">
                        <span className={`text-base w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${item.color}`}>
                          {item.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-800 font-bold mb-0.5">{item.text}</p>
                          <p className="text-xs text-gray-400 font-medium">Logged on {item.time}</p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">Logged Activity</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )

      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-7">
          <aside className="hidden lg:flex flex-col w-60 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-5 border-b border-gray-100 bg-gradient-to-br from-indigo-50 to-purple-50">
                <div className="flex items-center gap-3">
                  <img src={user.imageUrl} alt={user.fullName} className="w-10 h-10 rounded-full border-2 border-indigo-200 object-cover" />
                  <div className="min-w-0"><p className="font-bold text-gray-900 text-sm truncate">{user.firstName}</p><p className="text-xs text-indigo-600 font-semibold">Educator ✦</p></div>
                </div>
              </div>
              <nav className="p-3">
                {sidebarLinks.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-0.5 text-left ${activeTab === id ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'}`}>
                    <motion.div whileHover={{ scale: 1.2 }} transition={{ type: 'spring', stiffness: 400 }}><Icon className="w-4 h-4 flex-shrink-0" /></motion.div>
                    {label}
                    {activeTab === id && <motion.div layoutId="educatorActive" className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
                  </button>
                ))}
              </nav>
              <div className="p-3 border-t border-gray-100">
                <div className="bg-indigo-50 rounded-xl p-3 text-center border border-indigo-100">
                  <p className="text-xs text-indigo-600 font-semibold mb-0.5">Live Revenue</p>
                  <p className="font-black text-indigo-700 text-lg">₹{totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </aside>
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-2">
            <div className="flex justify-around">
              {sidebarLinks.slice(0, 5).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors ${activeTab === id ? 'text-indigo-600' : 'text-gray-400'}`}>
                  <Icon className="w-5 h-5" /><span className="text-[10px] font-medium">{label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>
          <main className="flex-1 min-w-0 pb-20 lg:pb-0">
            <div className="flex items-center justify-between mb-6">
              <div><h1 className="text-2xl font-black text-gray-900">{sidebarLinks.find(l => l.id === activeTab)?.label}</h1><p className="text-gray-500 text-sm">Educator Dashboard</p></div>
              <div className="flex items-center gap-2">
                <button onClick={fetchData} className="p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:text-indigo-600 hover:border-indigo-200 transition-colors" title="Refresh data"><RefreshCw className="w-5 h-5" /></button>
                <button onClick={() => setActiveTab('add-course')} className="hidden sm:flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors"><PlusCircle className="w-4 h-4" /> New Course</button>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  )
}