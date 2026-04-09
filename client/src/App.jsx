import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useUser } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import Courses from './pages/Courses'
import CourseDetail from './pages/CourseDetail'
import Quiz from './pages/Quiz'
import QuizStudy from './pages/QuizStudy'
import ResumeBuilder from './pages/ResumeBuilder'
import StudyNews from './pages/StudyNews'
import Payment from './pages/Payment'
import PaymentSuccess from './pages/PaymentSuccess'
import PaymentCancel from './pages/PaymentCancel'
import StudentDashboard from './pages/dashboard/StudentDashboard'
import EducatorDashboard from './pages/dashboard/EducatorDashboard'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import AdminLogin from './pages/AdminLogin'
import Profile from './pages/Profile'
import {useApi} from './utils/api'

function ProfileGuard({ children }) {
  const { isSignedIn, isLoaded } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const api = useApi()

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return

    const skipPaths = ['/complete-profile', '/admin-login']
    if (skipPaths.includes(location.pathname)) return

    const checkProfile = async () => {
      try {
        // ✅ Handle pending admin upgrade — triggered when user verified admin creds before signing in
        const pendingAdminUpgrade = localStorage.getItem('pendingAdminUpgrade')
        if (pendingAdminUpgrade) {
          localStorage.removeItem('pendingAdminUpgrade')
          await api.post('/api/users/sync', { forceRole: 'admin' })
          navigate('/dashboard/admin')
          window.location.href = '/dashboard/admin'
          return
        }

        // ✅ Handle educator data stored during signup
        const userRole = localStorage.getItem('userRole')
        if (userRole === 'educator') {
          const bio = localStorage.getItem('educatorBio') || ''
          const experience = localStorage.getItem('educatorExperience') || ''
          localStorage.removeItem('userRole')
          localStorage.removeItem('educatorBio')
          localStorage.removeItem('educatorExperience')
          
          await api.post('/api/users/sync', { 
            forceRole: 'educator',
            profile: { bio, experience }
          })
          navigate('/dashboard/educator')
          window.location.href = '/dashboard/educator'
          return
        }
        
        if (userRole === 'student') {
          localStorage.removeItem('userRole')
          await api.post('/api/users/sync', { forceRole: 'student' })
          navigate('/dashboard/student')
          window.location.href = '/dashboard/student'
          return
        }

        await api.post('/api/users/sync')
      } catch (err) {
        console.error("Profile sync error:", err?.response?.data || err.message)
      }
    }

    checkProfile()
  }, [isSignedIn, isLoaded, location.pathname])

  return children
}


function AdminGuard({ children }) {
  const { isSignedIn, isLoaded } = useUser()
  const [role, setRole] = React.useState(null)
  const navigate = useNavigate()
  const api = useApi()

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return

    const fetchUser = async () => {
      try {
        const res = await api.get('/api/users/me') // 👈 IMPORTANT
        setRole(res.data.user.role)

if (res.data.user.role !== 'admin') {
  navigate('/dashboard/student')
}
      } catch (err) {
        console.error(err)
      }
    }

    fetchUser()
  }, [isLoaded, isSignedIn])

  if (!role) return null

  return children
}

function EducatorGuard({ children }) {
  const { isSignedIn, isLoaded } = useUser()
  const [role, setRole] = React.useState(null)
  const navigate = useNavigate()
  const api = useApi()

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return
    const fetchUser = async () => {
      try {
        const res = await api.get('/api/users/me')
        const userRole = res.data.user.role
        setRole(userRole)
        if (userRole !== 'educator' && userRole !== 'admin') {
          navigate('/')
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchUser()
  }, [isLoaded, isSignedIn])

  if (!role) return null
  return children
}

function StudentGuard({ children }) {
  const { isSignedIn, isLoaded } = useUser()
  const [role, setRole] = React.useState(null)
  const navigate = useNavigate()
  const api = useApi()

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return
    const fetchUser = async () => {
      try {
        const res = await api.get('/api/users/me')
        const userRole = res.data.user.role
        setRole(userRole)
        // Admin also has access to student dashboard
        if (userRole !== 'student' && userRole !== 'admin') {
          navigate('/')
        }
      } catch (err) {
        console.error(err)
      }
    }
    fetchUser()
  }, [isLoaded, isSignedIn])

  if (!role) return null
  return children
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <ProfileGuard>
        <Routes>
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="courses" element={<Courses />} />
            <Route path="courses/:id" element={<CourseDetail />} />
            <Route path="payment/:id" element={<Payment />} />
            <Route path="payment/success" element={<PaymentSuccess />} />
            <Route path="payment/cancel" element={<PaymentCancel />} />
            <Route path="quiz" element={<Quiz />} />
<Route path="quiz/study" element={<QuizStudy />} />
            <Route path="resume-builder" element={<ResumeBuilder />} />
            <Route path="study-news" element={<StudyNews />} />
            <Route path="profile" element={<Profile />} />
            <Route path="dashboard/student" element={<StudentGuard><StudentDashboard /></StudentGuard>} />
            <Route path="dashboard/educator" element={<EducatorGuard><EducatorDashboard /></EducatorGuard>} />
            <Route
  path="dashboard/admin"
  element={
    <AdminGuard>
      <AdminDashboard />
    </AdminGuard>
  }
/>
          </Route>
        </Routes>
      </ProfileGuard>
      </>
  )
}