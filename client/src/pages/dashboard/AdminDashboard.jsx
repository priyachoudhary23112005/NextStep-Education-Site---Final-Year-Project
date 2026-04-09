import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, BookOpen, DollarSign,
  ShieldAlert, Megaphone, BarChart2, Bell,
  CheckCircle, XCircle, Ban, UserCheck,
  TrendingUp, ArrowUp, RefreshCw, Trash2,
  AlertTriangle, Eye, Crown, Lock, Send,
  ChevronRight, Activity
} from 'lucide-react'
import { useApi } from '../../utils/api'

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const sidebarLinks = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'users', label: 'Manage Users', icon: Users },
  { id: 'courses', label: 'Course Approvals', icon: BookOpen },
  { id: 'payments', label: 'Payments', icon: DollarSign },
  { id: 'enrollments', label: 'Enrollments', icon: Activity },
  { id: 'announcements', label: 'Announcements', icon: Megaphone },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'activity', label: 'Activity Feed', icon: Activity },
]

function StatCard({ icon: Icon, label, value, change, color, bg }) {
  const isUp = change >= 0
  return (
    <motion.div variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-xl ${bg}`}><Icon className={`w-5 h-5 ${color}`} /></div>
        <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${isUp ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
          {isUp ? <ArrowUp className="w-3 h-3" /> : null}{Math.abs(change)}%
        </div>
      </div>
      <p className="text-2xl font-black text-gray-900 mb-0.5">{value}</p>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
    </motion.div>
  )
}

function ProgressBar({ value, color = 'bg-red-500' }) {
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
        <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Loading admin data...</p>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const { user, isSignedIn, isLoaded } = useUser()
  const api = useApi()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [pendingCourses, setPendingCourses] = useState([])
  const [payments, setPayments] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [courses, setCourses] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [annForm, setAnnForm] = useState({ title: '', message: '', type: 'info', targetRole: 'all' })
  const [annSuccess, setAnnSuccess] = useState(false)
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [roleModal, setRoleModal] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [adminChecked, setAdminChecked] = useState(false)

  // ✅ Check DB role instead of matching email — works with the admin login credential upgrade flow
  useEffect(() => {
    if (!isLoaded) return
    if (!isSignedIn) {
      setIsAdmin(false)
      setAdminChecked(true)
      return
    }
    const checkAdmin = async () => {
      try {
        const res = await api.get('/api/users/me')
        const role = res.data?.user?.role
        setIsAdmin(role === 'admin')
      } catch (err) {
        console.error('Admin check failed:', err)
        setIsAdmin(false)
      }
      setAdminChecked(true)
    }
    checkAdmin()
  }, [isLoaded, isSignedIn])

  useEffect(() => {
    if (!isAdmin) return
    fetchAll()
  }, [isAdmin])


  const fetchAll = async () => {
    setLoading(true)
    try {
      const [statsRes, usersRes, pendingRes, paymentsRes, enrollRes, annRes, actRes] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/users'),
        api.get('/api/admin/courses/pending'),
        api.get('/api/admin/payments'),
        api.get('/api/admin/enrollments'),
        api.get('/api/admin/announcements'),
        api.get('/api/activities').catch(() => ({ data: [] })),
      ])
      setStats(statsRes.data)
      setUsers(usersRes.data)
      setPendingCourses(pendingRes.data)
      setPayments(paymentsRes.data)
      setEnrollments(enrollRes.data)
      setAnnouncements(annRes.data)
      setActivities(actRes.data || [])
    } catch (err) {
      console.error('Admin fetch error:', err)
    }
    setLoading(false)
  }

  const handleApprove = async (courseId) => {
    setActionLoading(courseId)
    try {
      await api.put(`/api/admin/courses/${courseId}/approve`)
      setPendingCourses(prev => prev.filter(c => c._id !== courseId))
    } catch (err) { console.error(err) }
    setActionLoading(null)
  }

  const handleReject = async () => {
    if (!rejectModal) return
    setActionLoading(rejectModal)
    try {
      await api.put(`/api/admin/courses/${rejectModal}/reject`, { reason: rejectReason })
      setPendingCourses(prev => prev.filter(c => c._id !== rejectModal))
      setRejectModal(null); setRejectReason('')
    } catch (err) { console.error(err) }
    setActionLoading(null)
  }

  const handleBanToggle = async (userId) => {
    setActionLoading(userId)
    try {
      const res = await api.put(`/api/admin/users/${userId}/ban`, { banReason: 'Violated platform terms' })
      setUsers(prev => prev.map(u => u.clerkId === userId ? res.data : u))
    } catch (err) { console.error(err) }
    setActionLoading(null)
  }

  const handleRoleChange = async (userId, role) => {
    setActionLoading(userId)
    try {
      const res = await api.put(`/api/admin/users/${userId}/role`, { role })
      setUsers(prev => prev.map(u => u.clerkId === userId ? res.data : u))
      setRoleModal(null)
    } catch (err) { console.error(err) }
    setActionLoading(null)
  }

  const handleAnnouncement = async () => {
    if (!annForm.title || !annForm.message) return
    try {
      const res = await api.post('/api/admin/announcements', annForm)
      setAnnouncements(prev => [res.data, ...prev])
      setAnnForm({ title: '', message: '', type: 'info', targetRole: 'all' })
      setAnnSuccess(true)
      setTimeout(() => setAnnSuccess(false), 3000)
    } catch (err) { console.error(err) }
  }

  const handleDeleteAnn = async (id) => {
    try {
      await api.delete(`/api/admin/announcements/${id}`)
      setAnnouncements(prev => prev.filter(a => a._id !== id))
    } catch (err) { console.error(err) }
  }

  const monthlyChart = (() => {
    const months = stats?.monthlyRevenue || []
    if (!months.length) return Array(6).fill(null).map((_, i) => ({ month: MONTHS[i], amount: 0 }))
    return months.map(m => ({ month: MONTHS[m._id.month - 1], amount: m.total }))
  })()
  const maxRev = Math.max(...monthlyChart.map(r => r.amount), 1)

  if (!isLoaded || !adminChecked) return <div className="min-h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" /></div>

  if (!isSignedIn || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><Lock className="w-8 h-8 text-red-500" /></div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Access Only</h2>
          <p className="text-gray-500 text-sm mb-5">
            {isSignedIn
              ? 'Your account does not have admin privileges. Use the admin login in the navbar to upgrade your access.'
              : 'Please sign in with an admin account first, then use the admin login to verify your credentials.'}
          </p>
          <Link to="/" className="bg-red-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-colors">Go Home</Link>
        </div>
      </div>
    )
  }


  const roleColors = { admin: 'bg-red-50 text-red-700 border-red-200', educator: 'bg-indigo-50 text-indigo-700 border-indigo-200', student: 'bg-blue-50 text-blue-700 border-blue-200' }
  const annTypeColors = { info: 'bg-blue-50 border-blue-200 text-blue-700', warning: 'bg-yellow-50 border-yellow-200 text-yellow-700', success: 'bg-green-50 border-green-200 text-green-700', error: 'bg-red-50 border-red-200 text-red-700' }

  const activityFeed = activities.map(a => ({
    icon: a.icon || '📌',
    text: a.title,
    time: new Date(a.createdAt).toLocaleDateString(),
    color: 'bg-red-50 text-red-600'
  }))

  const renderContent = () => {
    if (loading) return <Loader />

    switch (activeTab) {
      case 'overview':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="relative bg-gradient-to-br from-slate-900 via-rose-950 to-red-900 rounded-3xl p-8 overflow-hidden shadow-2xl border border-white/5">
              <div className="absolute right-0 top-0 w-64 h-64 bg-red-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className="absolute left-0 bottom-0 w-64 h-64 bg-rose-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
              <div className="relative flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 p-0.5 shadow-lg shadow-yellow-500/20">
                  <div className="w-full h-full rounded-[14px] bg-slate-900 flex items-center justify-center border border-white/10">
                    <Crown className="w-10 h-10 text-amber-400" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 bg-amber-400/20 text-amber-400 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-amber-400/30">Super Admin</span>
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tight">{user.fullName}</h2>
                  <p className="text-rose-200/60 text-xs font-medium mt-1 flex items-center gap-2">
                    <ShieldAlert className="w-3 h-3" /> System Controller • {user.primaryEmailAddress?.emailAddress}
                  </p>
                </div>
                <div className="md:ml-auto flex flex-col items-start md:items-end">
                  <p className="text-rose-200/40 text-[10px] font-black uppercase tracking-widest mb-1">Total Platform Revenue</p>
                  <p className="text-white font-black text-4xl tracking-tighter">₹{(stats?.totalRevenue || 0).toLocaleString()}</p>
                  <div className="flex items-center gap-1.5 text-green-400 text-xs font-bold mt-1 bg-green-400/10 px-2 py-0.5 rounded-full border border-green-400/20">
                    <TrendingUp className="w-3 h-3" /> +14.2% this month
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Users} label="Total Users" value={(stats?.totalUsers || 0).toLocaleString()} change={8} color="text-blue-600" bg="bg-blue-50" />
              <StatCard icon={DollarSign} label="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`} change={24} color="text-green-600" bg="bg-green-50" />
              <StatCard icon={BookOpen} label="Published Courses" value={stats?.publishedCourses || 0} change={5} color="text-purple-600" bg="bg-purple-50" />
              <StatCard icon={Activity} label="Total Enrollments" value={(stats?.totalEnrollments || 0).toLocaleString()} change={15} color="text-orange-600" bg="bg-orange-50" />
            </motion.div>

            <motion.div variants={stagger} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={UserCheck} label="Students" value={(stats?.totalStudents || 0).toLocaleString()} change={10} color="text-cyan-600" bg="bg-cyan-50" />
              <StatCard icon={Crown} label="Educators" value={stats?.totalEducators || 0} change={3} color="text-indigo-600" bg="bg-indigo-50" />
              <StatCard icon={AlertTriangle} label="Pending Courses" value={stats?.pendingCourses || 0} change={0} color="text-yellow-600" bg="bg-yellow-50" />
              <StatCard icon={DollarSign} label="Paid Orders" value={stats?.totalPayments || 0} change={18} color="text-red-600" bg="bg-red-50" />
            </motion.div>

            <div className="grid lg:grid-cols-2 gap-6">
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-900 mb-5">Monthly Revenue (Live)</h3>
                <div className="flex items-end gap-2 h-32">
                  {monthlyChart.map((d, i) => (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div initial={{ height: 0 }} animate={{ height: `${(d.amount / maxRev) * 100}%` }} transition={{ delay: i * 0.08, duration: 0.6, ease: 'easeOut' }}
                        className={`w-full rounded-t-lg min-h-[4px] ${i === monthlyChart.length - 1 ? 'bg-red-600' : 'bg-red-200'}`} />
                      <span className="text-xs text-gray-400">{d.month}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-bold text-gray-900">Pending Approvals</h3>
                  <button onClick={() => setActiveTab('courses')} className="text-red-600 text-sm font-semibold flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
                </div>
                {pendingCourses.length === 0 ? (
                  <div className="text-center py-6"><CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" /><p className="text-gray-500 text-sm">All courses reviewed!</p></div>
                ) : (
                  <div className="space-y-3">
                    {pendingCourses.slice(0, 3).map((course) => (
                      <div key={course._id} className="flex items-center gap-3 p-3 bg-yellow-50 rounded-xl border border-yellow-100">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate">{course.title}</p>
                          <p className="text-xs text-gray-500">{course.category} • {course.level}</p>
                        </div>
                        <div className="flex gap-1.5">
                          <button onClick={() => handleApprove(course._id)} disabled={actionLoading === course._id}
                            className="p-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-60">
                            <CheckCircle className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => setRejectModal(course._id)}
                            className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-bold text-gray-900">Recent Payments (Live)</h3>
                <button onClick={() => setActiveTab('payments')} className="text-red-600 text-sm font-semibold flex items-center gap-1">View All <ChevronRight className="w-4 h-4" /></button>
              </div>
              <div className="space-y-3">
                {payments.slice(0, 4).map((p, i) => (
                  <div key={p._id || i} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0"><DollarSign className="w-4 h-4 text-green-600" /></div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{p.courseTitle}</p>
                      <p className="text-xs text-gray-400">{p.userEmail} • {new Date(p.paidAt).toLocaleDateString()}</p>
                    </div>
                    <span className="font-black text-green-700 text-sm">₹{p.amount.toLocaleString()}</span>
                  </div>
                ))}
                {payments.length === 0 && <p className="text-center text-gray-400 text-sm py-4">No payments yet</p>}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'users':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-gray-900">Manage Users</h2><p className="text-gray-500 text-sm">{users.length} total users in MongoDB</p></div>
              <button onClick={fetchAll} className="flex items-center gap-1.5 text-red-600 text-sm font-semibold hover:text-red-700"><RefreshCw className="w-4 h-4" />Refresh</button>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {['User', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map((u, i) => (
                      <motion.tr key={u._id || u.clerkId || i} variants={fadeUp} className={`hover:bg-gray-50 transition-colors ${u.isBanned ? 'opacity-60' : ''}`}>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-gray-800 text-sm">{u.firstName} {u.lastName}</p>
                        </td>
                        <td className="px-4 py-4"><p className="text-sm text-gray-600 truncate max-w-36">{u.email}</p></td>
                        <td className="px-4 py-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${roleColors[u.role] || roleColors.student}`}>{u.role}</span>
                        </td>
                        <td className="px-4 py-4 text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${u.isBanned ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                            {u.isBanned ? 'Banned' : 'Active'}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex gap-1.5">
                            <button onClick={() => setRoleModal(u)}
                              className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors" title="Change role">
                              <UserCheck className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleBanToggle(u.clerkId)} disabled={actionLoading === u.clerkId}
                              className={`p-1.5 rounded-lg transition-colors disabled:opacity-60 ${u.isBanned ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-500 hover:bg-red-100'}`}
                              title={u.isBanned ? 'Unban user' : 'Ban user'}>
                              {actionLoading === u.clerkId ? <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Ban className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
            {users.length === 0 && (
              <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-sm">No users found. Users appear after they sign up.</p>
              </div>
            )}
          </motion.div>
        )

      case 'courses':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-gray-900">Course Approvals</h2><p className="text-gray-500 text-sm">{pendingCourses.length} pending review</p></div>
              <button onClick={fetchAll} className="flex items-center gap-1.5 text-red-600 text-sm font-semibold"><RefreshCw className="w-4 h-4" />Refresh</button>
            </motion.div>
            {pendingCourses.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">All Caught Up!</h3>
                <p className="text-gray-500 text-sm">No courses pending review.</p>
              </motion.div>
            ) : (
              pendingCourses.map((course) => (
                <motion.div key={course._id} variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">Pending Review</span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{course.category}</span>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{course.level}</span>
                      </div>
                      <h3 className="font-bold text-gray-900 mb-1">{course.title}</h3>
                      <p className="text-gray-500 text-sm mb-1">By: {course.instructor}</p>
                      <p className="text-gray-600 text-sm line-clamp-2 mb-3">{course.description}</p>
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                        <span>💰 ₹{course.price}</span>
                        <span>⏱ {course.totalHours}h</span>
                        <span>📚 {course.totalLectures} lectures</span>
                        <span>📅 {new Date(course.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => handleApprove(course._id)} disabled={actionLoading === course._id}
                        className="flex items-center gap-2 bg-green-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-green-600 transition-colors disabled:opacity-60"
                      >
                        {actionLoading === course._id ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        Approve
                      </motion.button>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                        onClick={() => setRejectModal(course._id)}
                        className="flex items-center gap-2 bg-red-500 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-red-600 transition-colors"
                      >
                        <XCircle className="w-4 h-4" /> Reject
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )

      case 'payments':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-5">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div><h2 className="text-xl font-bold text-gray-900">All Payments</h2><p className="text-gray-500 text-sm">{payments.length} transactions from MongoDB</p></div>
              <button onClick={fetchAll} className="flex items-center gap-1.5 text-red-600 text-sm font-semibold"><RefreshCw className="w-4 h-4" />Refresh</button>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      {['User Email', 'Course', 'Amount', 'Date', 'Status'].map(h => (
                        <th key={h} className="px-5 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {payments.map((p, i) => (
                      <motion.tr key={i} variants={fadeUp} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4"><p className="text-sm text-gray-700 truncate max-w-40">{p.userEmail || p.userId?.slice(0, 16) + '...'}</p></td>
                        <td className="px-5 py-4"><p className="text-sm font-medium text-gray-800 truncate max-w-40">{p.courseTitle}</p></td>
                        <td className="px-5 py-4"><span className="font-black text-green-700">₹{p.amount.toLocaleString()}</span></td>
                        <td className="px-5 py-4 text-sm text-gray-500">{new Date(p.paidAt).toLocaleDateString()}</td>
                        <td className="px-5 py-4">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${p.status === 'completed' ? 'bg-green-50 text-green-700' : p.status === 'refunded' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'}`}>
                            {p.status}
                          </span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
                {payments.length === 0 && <div className="text-center py-10 text-gray-400 text-sm">No payments yet</div>}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'enrollments':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp} className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Platform Activity Roadmap</h2>
                <p className="text-sm text-gray-500">{enrollments.length} global enrollments tracked</p>
              </div>
              <button onClick={fetchAll} className="flex items-center gap-1.5 text-red-600 text-sm font-semibold hover:text-red-700">
                <RefreshCw className="w-4 h-4" /> Refresh
              </button>
            </motion.div>

            {enrollments.length === 0 ? (
              <motion.div variants={fadeUp} className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="font-bold text-gray-700 mb-2">Platform is quiet</h3>
                <p className="text-gray-500 text-sm">New enrollments will appear on the roadmap as they happen.</p>
              </motion.div>
            ) : (
              <div className="relative border-l-2 border-gray-100 ml-6 space-y-8 pb-4">
                {enrollments.map((e, idx) => {
                  const isDone = e.progress === 100
                  return (
                    <motion.div key={e._id || idx} variants={fadeUp} className="relative pl-8">
                      <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 bg-white ${isDone ? 'border-green-500 bg-green-500' : 'border-red-500'}`}>
                        {isDone && <CheckCircle className="w-full h-full text-white absolute -inset-0.5" />}
                      </div>
                      <div className={`bg-white rounded-2xl p-5 border shadow-sm transition-all hover:shadow-md ${isDone ? 'border-green-100 hover:border-green-200' : 'border-gray-100 hover:border-red-100'}`}>
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-900 flex items-center justify-center text-red-500 font-black text-xl flex-shrink-0 border border-red-500/20">
                            {e.courseTitle[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start mb-1">
                              <h3 className="font-bold text-gray-900 text-sm truncate">{e.courseTitle}</h3>
                              <span className="text-[10px] font-black text-gray-400 uppercase">ENR-{e._id?.slice(-6).toUpperCase()}</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-3">User: <span className="font-mono text-red-600">{e.userId?.slice(-12)}</span> • Started: {new Date(e.enrolledAt).toLocaleDateString()}</p>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <ProgressBar value={e.progress || 0} color={isDone ? 'bg-green-500' : 'bg-red-500'} />
                              </div>
                              <span className="text-xs font-black text-gray-700 w-8 text-right">{e.progress || 0}%</span>
                            </div>
                          </div>
                          <div className="flex-shrink-0 sm:text-right flex flex-col items-start sm:items-end gap-1">
                             <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${isDone ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                               {isDone ? 'Goal Reached' : 'Learning'}
                             </span>
                             <p className="text-[10px] text-gray-400 font-bold">{new Date(e.enrolledAt).getHours()}:{new Date(e.enrolledAt).getMinutes()} Today</p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </motion.div>
        )

      case 'announcements':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}><h2 className="text-xl font-bold text-gray-900 mb-1">Announcements</h2><p className="text-gray-500 text-sm">Send platform-wide announcements to users</p></motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-bold text-red-600 text-sm uppercase tracking-wider border-b border-gray-100 pb-3">New Announcement</h3>
              {annSuccess && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-green-50 border border-green-200 rounded-xl p-3 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" /><span className="text-green-700 text-sm font-semibold">Announcement sent successfully!</span>
                </motion.div>
              )}
              <input value={annForm.title} onChange={e => setAnnForm(f => ({ ...f, title: e.target.value }))} placeholder="Announcement Title *"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-300" />
              <textarea value={annForm.message} onChange={e => setAnnForm(f => ({ ...f, message: e.target.value }))} placeholder="Announcement message..." rows={4}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none" />
              <div className="grid grid-cols-2 gap-4">
                <select value={annForm.type} onChange={e => setAnnForm(f => ({ ...f, type: e.target.value }))}
                  className="px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white">
                  <option value="info">ℹ️ Info</option>
                  <option value="warning">⚠️ Warning</option>
                  <option value="success">✅ Success</option>
                  <option value="error">❌ Alert</option>
                </select>
                <select value={annForm.targetRole} onChange={e => setAnnForm(f => ({ ...f, targetRole: e.target.value }))}
                  className="px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 bg-white">
                  <option value="all">All Users</option>
                  <option value="student">Students Only</option>
                  <option value="educator">Educators Only</option>
                </select>
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleAnnouncement}
                className="w-full bg-red-600 text-white py-3.5 rounded-xl font-bold hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                <Send className="w-4 h-4" /> Send Announcement
              </motion.button>
            </motion.div>
            <motion.div variants={fadeUp} className="space-y-3">
              <h3 className="font-bold text-gray-900">Active Announcements ({announcements.length})</h3>
              {announcements.length === 0 ? (
                <div className="bg-white rounded-2xl p-8 text-center border border-gray-100"><Megaphone className="w-10 h-10 text-gray-300 mx-auto mb-2" /><p className="text-gray-400 text-sm">No active announcements</p></div>
              ) : (
                announcements.map((ann) => (
                  <motion.div key={ann._id} variants={fadeUp} className={`rounded-2xl p-4 border flex items-start gap-3 ${annTypeColors[ann.type] || annTypeColors.info}`}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-sm">{ann.title}</p>
                        <span className="text-xs px-2 py-0.5 bg-white/60 rounded-full">→ {ann.targetRole}</span>
                      </div>
                      <p className="text-sm opacity-80">{ann.message}</p>
                      <p className="text-xs opacity-60 mt-1">{new Date(ann.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button onClick={() => handleDeleteAnn(ann._id)} className="p-1.5 bg-white/60 rounded-lg hover:bg-white/90 transition-colors flex-shrink-0"><Trash2 className="w-3.5 h-3.5" /></button>
                  </motion.div>
                ))
              )}
            </motion.div>
          </motion.div>
        )

      case 'analytics':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-6">
            <motion.div variants={fadeUp}><h2 className="text-xl font-bold text-gray-900 mb-1">Platform Analytics</h2><p className="text-gray-500 text-sm">Real-time data from MongoDB</p></motion.div>
            <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'User Growth Rate', value: `${users.length} users`, pct: Math.min((users.length / 100) * 100, 100), color: 'bg-blue-500' },
                { label: 'Revenue Growth', value: `₹${(stats?.totalRevenue || 0).toLocaleString()}`, pct: Math.min((stats?.totalRevenue || 0) / 1000, 100), color: 'bg-green-500' },
                { label: 'Course Approval Rate', value: `${stats?.publishedCourses || 0} published`, pct: stats?.pendingCourses > 0 ? Math.round((stats.publishedCourses / (stats.publishedCourses + stats.pendingCourses)) * 100) : 100, color: 'bg-purple-500' },
                { label: 'Enrollment Rate', value: `${stats?.totalEnrollments || 0} enrollments`, pct: Math.min((stats?.totalEnrollments || 0) / 10, 100), color: 'bg-orange-500' },
              ].map((item, i) => (
                <motion.div key={i} variants={fadeUp} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-semibold text-gray-700 text-sm">{item.label}</p>
                    <p className="font-black text-gray-900 text-sm">{item.value}</p>
                  </div>
                  <ProgressBar value={item.pct} color={item.color} />
                  <p className="text-xs text-gray-400 mt-1">{item.pct}% of target</p>
                </motion.div>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-4">User Distribution</h3>
              <div className="space-y-4">
                {[
                  { label: 'Students', count: stats?.totalStudents || 0, total: stats?.totalUsers || 1, color: 'bg-blue-500' },
                  { label: 'Educators', count: stats?.totalEducators || 0, total: stats?.totalUsers || 1, color: 'bg-indigo-500' },
                ].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium text-gray-700">{item.label}</span>
                      <span className="font-bold text-gray-900">{item.count} ({Math.round((item.count / item.total) * 100)}%)</span>
                    </div>
                    <ProgressBar value={Math.round((item.count / item.total) * 100)} color={item.color} />
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-900 mb-5">Revenue by Month (Live)</h3>
              <div className="flex items-end gap-3 h-40">
                {monthlyChart.map((d, i) => (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                    <p className="text-xs font-bold text-gray-600">₹{(d.amount / 1000).toFixed(1)}K</p>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${(d.amount / maxRev) * 100}%` }} transition={{ delay: i * 0.1, duration: 0.7 }}
                      className={`w-full rounded-t-xl min-h-[4px] ${i === monthlyChart.length - 1 ? 'bg-gradient-to-t from-red-700 to-red-400' : 'bg-gradient-to-t from-red-200 to-red-100'}`} />
                    <span className="text-xs text-gray-400">{d.month}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'activity':
        return (
          <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-4">
            <motion.div variants={fadeUp}>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Activity Feed</h2>
              <p className="text-gray-500 text-sm">Your recent admin actions</p>
            </motion.div>
            <motion.div variants={fadeUp} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {activityFeed.length === 0 ? (
                <div className="text-center py-12">
                  <Activity className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                  <p className="text-gray-400 text-sm">No activity yet.</p>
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

      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-7">
          <aside className="hidden lg:flex flex-col w-60 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <div className="p-5 border-b border-gray-100 bg-gradient-to-br from-red-50 to-rose-50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center"><Crown className="w-5 h-5 text-yellow-300" /></div>
                  <div className="min-w-0"><p className="font-bold text-gray-900 text-sm truncate">{user.firstName}</p><p className="text-xs text-red-600 font-semibold">Super Admin 👑</p></div>
                </div>
              </div>
              <nav className="p-3">
                {sidebarLinks.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 mb-0.5 text-left ${activeTab === id ? 'bg-red-600 text-white shadow-md' : 'text-gray-600 hover:bg-red-50 hover:text-red-600'}`}>
                    <motion.div whileHover={{ scale: 1.2 }} transition={{ type: 'spring', stiffness: 400 }}><Icon className="w-4 h-4 flex-shrink-0" /></motion.div>
                    {label}
                    {id === 'courses' && pendingCourses.length > 0 && (
                      <span className="ml-auto bg-yellow-400 text-yellow-900 text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">{pendingCourses.length}</span>
                    )}
                    {activeTab === id && <motion.div layoutId="adminActive" className="ml-auto w-1.5 h-1.5 bg-white rounded-full" />}
                  </button>
                ))}
              </nav>
              <div className="p-3 border-t border-gray-100">
                <div className="bg-red-50 rounded-xl p-3 text-center border border-red-100">
                  <p className="text-xs text-red-600 font-semibold mb-0.5">Platform Revenue</p>
                  <p className="font-black text-red-700 text-lg">₹{(stats?.totalRevenue || 0).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </aside>

          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-2">
            <div className="flex justify-around">
              {sidebarLinks.slice(0, 5).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)} className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors ${activeTab === id ? 'text-red-600' : 'text-gray-400'}`}>
                  <Icon className="w-5 h-5" /><span className="text-[10px] font-medium">{label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          <main className="flex-1 min-w-0 pb-20 lg:pb-0">
            <div className="flex items-center justify-between mb-6">
              <div><h1 className="text-2xl font-black text-gray-900">{sidebarLinks.find(l => l.id === activeTab)?.label}</h1><p className="text-gray-500 text-sm">Admin Dashboard</p></div>
              <div className="flex items-center gap-2">
                <button onClick={fetchAll} className="p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-200 transition-colors" title="Refresh all data"><RefreshCw className="w-5 h-5" /></button>
                <button className="relative p-2.5 bg-white rounded-xl border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-200 transition-colors">
                  <Bell className="w-5 h-5" />
                  {pendingCourses.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />}
                </button>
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

      <AnimatePresence>
        {rejectModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setRejectModal(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"><XCircle className="w-6 h-6 text-red-500" /></div>
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Reject Course</h3>
              <p className="text-gray-500 text-sm text-center mb-4">Provide a reason for rejection</p>
              <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="Rejection reason..." rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none mb-4" />
              <div className="flex gap-3">
                <button onClick={() => setRejectModal(null)} className="flex-1 py-2.5 border border-gray-200 rounded-xl font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleReject} disabled={actionLoading} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 disabled:opacity-60">Reject</button>
              </div>
            </motion.div>
          </motion.div>
        )}
        {roleModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setRoleModal(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl" onClick={e => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-gray-900 text-center mb-2">Change Role</h3>
              <p className="text-gray-500 text-sm text-center mb-5">{roleModal.email}</p>
              <div className="space-y-2">
                {['student', 'educator', 'admin'].map((role) => (
                  <button key={role} onClick={() => handleRoleChange(roleModal.clerkId, role)} disabled={actionLoading === roleModal.clerkId}
                    className={`w-full py-3 rounded-xl font-bold capitalize transition-colors border-2 ${roleModal.role === role ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 text-gray-700 hover:border-red-300 hover:bg-red-50'}`}>
                    {role === 'admin' ? '👑 Admin' : role === 'educator' ? '🎓 Educator' : '📚 Student'}
                  </button>
                ))}
              </div>
              <button onClick={() => setRoleModal(null)} className="w-full mt-3 py-2.5 border border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}