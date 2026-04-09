import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUser, useClerk, SignInButton, SignUpButton } from '@clerk/clerk-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GraduationCap, Menu, X, ChevronDown, User,
  LayoutDashboard, LogOut, BookOpen, Shield, Eye, EyeOff
} from 'lucide-react'
import api from '../utils/api'

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Courses', path: '/courses' },
  { name: 'Study News', path: '/study-news' },
  { name: 'Quiz', path: '/quiz' },
  { name: 'Resume Builder', path: '/resume-builder' },
]

export default function Navbar() {
  const { isSignedIn, user } = useUser()
  const { signOut, openSignIn, openSignUp } = useClerk()
  const location = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [roleModal, setRoleModal] = useState(false)
  const [roleAction, setRoleAction] = useState('')
  const [selectedRole, setSelectedRole] = useState('')
  const [adminStep, setAdminStep] = useState(false)
  const [adminUsername, setAdminUsername] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  
  const [educatorStep, setEducatorStep] = useState(false)
  const [educatorBio, setEducatorBio] = useState('')
  const [educatorExperience, setEducatorExperience] = useState('')

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const handleSignOut = () => {
    signOut()
    setDropdownOpen(false)
    localStorage.removeItem('adminVerified')
    localStorage.removeItem('userRole')
    navigate('/')
  }

  const openRoleModal = (action) => {
    setRoleAction(action)
    setSelectedRole('')
    setAdminStep(false)
    setEducatorStep(false)
    setAdminError('')
    setAdminUsername('')
    setAdminPassword('')
    setEducatorBio('')
    setEducatorExperience('')
    setRoleModal(true)
    setMenuOpen(false)
  }

  const handleRoleContinue = () => {
    if (selectedRole === 'admin') {
      setAdminStep(true)
      return
    }
    if (selectedRole === 'educator' && !educatorStep) {
      setEducatorStep(true)
      return
    }
    
    // Store selected role and optional educator data temporarily
    localStorage.setItem('userRole', selectedRole)
    if (selectedRole === 'educator') {
      localStorage.setItem('educatorBio', educatorBio)
      localStorage.setItem('educatorExperience', educatorExperience)
    }

    setRoleModal(false)
    if (roleAction === 'login') openSignIn()
    else openSignUp()
  }

  const handleAdminLogin = async () => {
    setAdminLoading(true)
    setAdminError('')
    try {
      // Step 1: Verify admin credentials against backend
      const { data } = await api.post('/api/admin/login', {
        username: adminUsername,
        password: adminPassword,
      })
      if (data.success) {
        if (isSignedIn) {
          // Step 2a: Already signed into Clerk — upgrade role to admin in DB
          try {
            await api.post('/api/users/sync', { forceRole: 'admin' })
          } catch (syncErr) {
            console.error('Role upgrade error:', syncErr)
          }
          localStorage.setItem('adminVerified', 'true')
          setRoleModal(false)
          // Navigate and force a page reload to re-fetch the admin role check
          navigate('/dashboard/admin')
          window.location.href = '/dashboard/admin'
        } else {
          // Step 2b: Not signed in — store pending upgrade, then open Clerk sign-in
          localStorage.setItem('pendingAdminUpgrade', 'true')
          localStorage.setItem('adminVerified', 'true')
          setRoleModal(false)
          openSignIn()
        }
      }
    } catch (err) {
      setAdminError('Invalid admin credentials. Access denied.')
    } finally {
      setAdminLoading(false)
    }
  }


  const getDashboardPath = () => {
    const role = user?.publicMetadata?.role
    if (role === 'educator') return '/dashboard/educator'
    if (role === 'admin') return '/dashboard/admin'
    return '/dashboard/student'
  }

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="bg-primary-600 p-2 rounded-lg">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-primary-700">NextStep</span>
            </Link>
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    isActive(link.path)
                      ? 'bg-primary-50 text-primary-700 font-semibold'
                      : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>
            <div className="hidden md:flex items-center gap-3">
              {!isSignedIn ? (
                <>
                  <button
                    onClick={() => openRoleModal('login')}
                    className="text-sm font-medium text-primary-600 border border-primary-600 px-4 py-2 rounded-lg hover:bg-primary-50 transition-colors duration-200"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => openRoleModal('signup')}
                    className="text-sm font-medium text-white bg-primary-600 px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors duration-200"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 p-1 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                  >
                    <img
                      src={user.imageUrl}
                      alt={user.fullName}
                      className="w-8 h-8 rounded-full object-cover border-2 border-primary-200"
                    />
                    <span className="text-sm font-medium text-gray-700 max-w-24 truncate">{user.firstName}</span>
                    <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-800">{user.fullName}</p>
                        <p className="text-xs text-gray-500 truncate">{user.primaryEmailAddress?.emailAddress}</p>
                      </div>
                      <Link
                        to={getDashboardPath()}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <div className="border-t border-gray-100 mt-2 pt-2">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <button className="md:hidden p-2 rounded-md text-gray-600 hover:text-primary-600 hover:bg-gray-50" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.path) ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-gray-600 hover:text-primary-600 hover:bg-gray-50'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
              {!isSignedIn ? (
                <>
                  <button onClick={() => openRoleModal('login')} className="w-full text-sm font-medium text-primary-600 border border-primary-600 px-4 py-2 rounded-lg hover:bg-primary-50">Login</button>
                  <button onClick={() => openRoleModal('signup')} className="w-full text-sm font-medium text-white bg-primary-600 px-4 py-2 rounded-lg hover:bg-primary-700">Sign Up</button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 px-3 py-2">
                    <img src={user.imageUrl} alt={user.fullName} className="w-8 h-8 rounded-full border-2 border-primary-200" />
                    <div>
                      <p className="text-sm font-semibold text-gray-800">{user.fullName}</p>
                      <p className="text-xs text-gray-500">{user.primaryEmailAddress?.emailAddress}</p>
                    </div>
                  </div>
                  <Link to={getDashboardPath()} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-primary-50 rounded-md">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-md w-full">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      <AnimatePresence>
        {roleModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRoleModal(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 flex items-center justify-center z-50 px-4"
            >
              <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                <div className="bg-gradient-to-r from-primary-600 to-blue-600 p-6 text-white">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-6 h-6" />
                      <span className="text-lg font-bold">NextStep</span>
                    </div>
                    <button onClick={() => setRoleModal(false)} className="p-1 rounded-lg hover:bg-white/20 transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-blue-100 text-sm">
                    {adminStep ? 'Admin Verification' : roleAction === 'login' ? 'Welcome back! How are you joining?' : 'Join NextStep as...'}
                  </p>
                </div>

                <div className="p-6">
                  {!adminStep ? (
                    <>
                      <div className="space-y-3 mb-6">
                        <button
                          onClick={() => setSelectedRole('student')}
                          className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedRole === 'student' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${selectedRole === 'student' ? 'bg-primary-600' : 'bg-gray-100'}`}>
                            <BookOpen className={`w-5 h-5 ${selectedRole === 'student' ? 'text-white' : 'text-gray-500'}`} />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">Student</p>
                            <p className="text-gray-500 text-xs">Learn new skills and advance my career</p>
                          </div>
                        </button>
                        <button
                          onClick={() => setSelectedRole('educator')}
                          className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedRole === 'educator' ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${selectedRole === 'educator' ? 'bg-primary-600' : 'bg-gray-100'}`}>
                            <GraduationCap className={`w-5 h-5 ${selectedRole === 'educator' ? 'text-white' : 'text-gray-500'}`} />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">Educator</p>
                            <p className="text-gray-500 text-xs">Share knowledge and create courses</p>
                          </div>
                        </button>
                        <button
                          onClick={() => setSelectedRole('admin')}
                          className={`w-full p-4 rounded-xl border-2 transition-all duration-200 text-left flex items-center gap-4 ${selectedRole === 'admin' ? 'border-gray-700 bg-gray-50' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${selectedRole === 'admin' ? 'bg-gray-800' : 'bg-gray-100'}`}>
                            <Shield className={`w-5 h-5 ${selectedRole === 'admin' ? 'text-white' : 'text-gray-500'}`} />
                          </div>
                          <div>
                            <p className="font-bold text-gray-900 text-sm">Admin</p>
                            <p className="text-gray-500 text-xs">Platform administration access</p>
                          </div>
                        </button>
                      </div>
                      <button
                        onClick={handleRoleContinue}
                        disabled={!selectedRole}
                        className="w-full bg-primary-600 text-white font-bold py-3 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Continue
                      </button>
                    </>
                  ) : educatorStep ? (
                    <>
                      <div className="space-y-4 mb-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Short Bio</label>
                          <textarea
                            value={educatorBio}
                            onChange={e => setEducatorBio(e.target.value)}
                            placeholder="Tell us about yourself..."
                            rows="2"
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Experience</label>
                          <input
                            type="text"
                            value={educatorExperience}
                            onChange={e => setEducatorExperience(e.target.value)}
                            placeholder="e.g. 5+ years teaching React"
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => setEducatorStep(false)} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm">Back</button>
                        <button
                          onClick={handleRoleContinue}
                          disabled={!educatorBio || !educatorExperience}
                          className="flex-1 bg-primary-600 text-white font-bold py-2.5 rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50 text-sm"
                        >
                          Access Educator
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="space-y-4 mb-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Admin Username</label>
                          <input
                            type="text"
                            value={adminUsername}
                            onChange={e => setAdminUsername(e.target.value)}
                            placeholder="Enter admin username"
                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1.5 block">Admin Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={adminPassword}
                              onChange={e => setAdminPassword(e.target.value)}
                              onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                              placeholder="Enter admin password"
                              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 pr-11 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                            />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                          </div>
                        </div>
                        {adminError && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-xl">{adminError}</p>}
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => setAdminStep(false)} className="flex-1 border border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition-colors text-sm">Back</button>
                        <button
                          onClick={handleAdminLogin}
                          disabled={adminLoading || !adminUsername || !adminPassword}
                          className="flex-1 bg-gray-900 text-white font-bold py-2.5 rounded-xl hover:bg-gray-800 transition-colors disabled:opacity-50 text-sm"
                        >
                          {adminLoading ? 'Verifying...' : 'Access Admin'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}