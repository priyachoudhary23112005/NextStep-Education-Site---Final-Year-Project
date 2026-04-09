
import { useState, useEffect, useRef, useCallback } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApi } from '../utils/api'
import {
  User, Mail, Phone, MapPin, Briefcase, GraduationCap,
  Code, ExternalLink, Linkedin, Globe, Edit3, Save, X,
  Plus, Trash2, BookOpen, MessageSquare, Send, ChevronRight,
  Award, Star, Loader2, ArrowLeft, Activity
} from 'lucide-react'

const tabs = [
  { id: 'personal', label: 'Personal', icon: User },
  { id: 'professional', label: 'Professional', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code },
  { id: 'projects', label: 'Projects', icon: ExternalLink },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'chatbot', label: 'AI Chatbot', icon: Star },
]

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

export default function Profile() {
  const { isSignedIn, isLoaded, user } = useUser()
  const navigate = useNavigate()
  const api = useApi()

  const [activeTab, setActiveTab] = useState('personal')
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({})

  // Messages state
  const [conversations, setConversations] = useState([])
  const [contacts, setContacts] = useState([])
  const [selectedChat, setSelectedChat] = useState(null)
  const [messages, setMessages] = useState([])
  const [msgInput, setMsgInput] = useState('')
  const [msgLoading, setMsgLoading] = useState(false)
  const msgEndRef = useRef(null)
  const pollRef = useRef(null)

  // Activity feed
  const [activities, setActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)

  // Chatbot state
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: 'Hi! I\'m your AI learning assistant. Ask me anything about courses, careers, or skills!' }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)

  // Skill/interest input
  const [skillInput, setSkillInput] = useState('')
  const [interestInput, setInterestInput] = useState('')
  const [expertiseInput, setExpertiseInput] = useState('')

  useEffect(() => {
    if (isLoaded && !isSignedIn) navigate('/')
  }, [isLoaded, isSignedIn])

  useEffect(() => {
    if (!isLoaded || !isSignedIn) return
    loadProfile()
  }, [isLoaded, isSignedIn])

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/api/users/profile')
      setProfile(data)
      setForm(data)
    } catch (err) {
      console.error('Profile load error:', err)
    }
    setLoading(false)
  }

  const saveProfile = async () => {
    setSaving(true)
    try {
      const { data } = await api.put('/api/users/profile', form)
      setProfile(data)
      setForm(data)
      setEditing(false)
    } catch (err) {
      console.error('Profile save error:', err)
    }
    setSaving(false)
  }

  // Messages
  useEffect(() => {
    if (activeTab === 'messages' && isSignedIn) {
      loadConversations()
      loadContacts()
    }
    if (activeTab === 'activity' && isSignedIn) {
      loadActivities()
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [activeTab, isSignedIn])

  const loadActivities = async () => {
    setActivitiesLoading(true)
    try {
      const { data } = await api.get('/api/activities')
      setActivities(data)
    } catch (err) { console.error('Activity fetch error', err) }
    setActivitiesLoading(false)
  }

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/api/messages/conversations')
      setConversations(data)
    } catch (err) { console.error(err) }
  }

  const loadContacts = async () => {
    try {
      const { data } = await api.get('/api/messages/contacts')
      setContacts(data)
    } catch (err) { console.error(err) }
  }

  const openChat = async (partnerId, partnerName, partnerAvatar) => {
    setSelectedChat({ id: partnerId, name: partnerName, avatar: partnerAvatar })
    setMsgLoading(true)
    try {
      const { data } = await api.get(`/api/messages/${partnerId}`)
      setMessages(data)
    } catch (err) { console.error(err) }
    setMsgLoading(false)

    // Start polling
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(async () => {
      try {
        const { data } = await api.get(`/api/messages/${partnerId}`)
        setMessages(data)
      } catch {}
    }, 5000)
  }

  const sendMessage = async () => {
    if (!msgInput.trim() || !selectedChat) return
    try {
      await api.post('/api/messages', { receiverId: selectedChat.id, message: msgInput.trim() })
      setMsgInput('')
      const { data } = await api.get(`/api/messages/${selectedChat.id}`)
      setMessages(data)
    } catch (err) { console.error(err) }
  }

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Chatbot
  const sendChat = async () => {
    if (!chatInput.trim()) return
    const userMsg = { role: 'user', content: chatInput.trim() }
    setChatMessages(prev => [...prev, userMsg])
    setChatInput('')
    setChatLoading(true)
    try {
      const { data } = await api.post('/api/chat', {
        messages: [...chatMessages, userMsg],
        systemPrompt: 'You are a helpful learning assistant for NextStep education platform. Help students with course recommendations, career advice, and skill development.'
      })
      setChatMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      setChatMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' }])
    }
    setChatLoading(false)
  }

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // Form helpers
  const addEducation = () => setForm(f => ({ ...f, education: [...(f.education || []), { degree: '', institution: '', year: '', grade: '' }] }))
  const removeEducation = (i) => setForm(f => ({ ...f, education: f.education.filter((_, idx) => idx !== i) }))
  const updateEducation = (i, field, val) => setForm(f => ({ ...f, education: f.education.map((e, idx) => idx === i ? { ...e, [field]: val } : e) }))

  const addProject = () => setForm(f => ({ ...f, projects: [...(f.projects || []), { name: '', description: '', techStack: '', link: '' }] }))
  const removeProject = (i) => setForm(f => ({ ...f, projects: f.projects.filter((_, idx) => idx !== i) }))
  const updateProject = (i, field, val) => setForm(f => ({ ...f, projects: f.projects.map((p, idx) => idx === i ? { ...p, [field]: val } : p) }))

  if (!isLoaded || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading profile...</p>
        </div>
      </div>
    )
  }

  const isEducator = profile?.role === 'educator'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary-700 via-primary-600 to-blue-500 rounded-2xl p-6 mb-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex items-center gap-4">
            <img src={user?.imageUrl} alt={user?.fullName} className="w-16 h-16 rounded-full border-3 border-white/40 object-cover" />
            <div>
              <h1 className="text-2xl font-black text-white">{user?.fullName}</h1>
              <p className="text-blue-200 text-sm">{user?.primaryEmailAddress?.emailAddress}</p>
              <span className="inline-block mt-1 text-xs bg-white/20 text-white px-3 py-1 rounded-full font-semibold capitalize">
                {profile?.role || 'Student'}
              </span>
            </div>
          </div>
        </motion.div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-24">
              <nav className="p-3">
                {tabs.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all mb-0.5 text-left ${
                      activeTab === id ? 'bg-primary-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                    }`}>
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Mobile tabs */}
          <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-2 py-2">
            <div className="flex justify-around">
              {tabs.slice(0, 5).map(({ id, label, icon: Icon }) => (
                <button key={id} onClick={() => setActiveTab(id)}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-colors ${activeTab === id ? 'text-primary-600' : 'text-gray-400'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Main content */}
          <main className="flex-1 min-w-0 pb-20 lg:pb-0">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                {tabs.find(t => t.id === activeTab)?.label}
              </h2>
              {['personal', 'professional', 'education', 'skills', 'projects'].includes(activeTab) && (
                <div className="flex gap-2">
                  {editing ? (
                    <>
                      <button onClick={saveProfile} disabled={saving}
                        className="flex items-center gap-1.5 bg-primary-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-700 transition-colors disabled:opacity-50">
                        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button onClick={() => { setForm(profile); setEditing(false) }}
                        className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-50">
                        <X className="w-4 h-4" /> Cancel
                      </button>
                    </>
                  ) : (
                    <button onClick={() => setEditing(true)}
                      className="flex items-center gap-1.5 bg-primary-50 text-primary-700 px-4 py-2 rounded-xl text-sm font-bold hover:bg-primary-100 transition-colors">
                      <Edit3 className="w-4 h-4" /> Edit
                    </button>
                  )}
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={activeTab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>

                {/* ── PERSONAL TAB ── */}
                {activeTab === 'personal' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <h3 className="font-bold text-gray-900 mb-4">Basic Information</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                          { label: 'Full Name', field: 'name', icon: User, type: 'text' },
                          { label: 'Phone', field: 'phone', icon: Phone, type: 'tel' },
                          { label: 'Location', field: 'location', icon: MapPin, type: 'text' },
                          { label: 'LinkedIn', field: 'linkedin', icon: Linkedin, type: 'url' },
                          { label: 'Website', field: 'website', icon: Globe, type: 'url' },
                          { label: 'Portfolio', field: 'portfolio', icon: ExternalLink, type: 'url' },
                        ].map(({ label, field, icon: Icon, type }) => (
                          <div key={field}>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                              <Icon className="w-3.5 h-3.5" /> {label}
                            </label>
                            {editing ? (
                              <input type={type} value={form[field] || ''} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                            ) : (
                              <p className="text-gray-800 text-sm py-2.5">{profile?.[field] || '—'}</p>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="mt-4">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Bio</label>
                        {editing ? (
                          <textarea value={form.bio || ''} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                            rows={3} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
                        ) : (
                          <p className="text-gray-700 text-sm leading-relaxed">{profile?.bio || 'No bio added yet.'}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── PROFESSIONAL TAB ── */}
                {activeTab === 'professional' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <h3 className="font-bold text-gray-900 mb-4">
                        {isEducator ? 'Educator Profile' : 'Professional Details'}
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Experience</label>
                          {editing ? (
                            <textarea value={form.experience || ''} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))}
                              rows={4} placeholder="Describe your professional experience..."
                              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" />
                          ) : (
                            <p className="text-gray-700 text-sm leading-relaxed">{profile?.experience || 'No experience added.'}</p>
                          )}
                        </div>
                        {isEducator && (
                          <div>
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5 block">Subject Expertise</label>
                            <div className="flex flex-wrap gap-2 mb-2">
                              {(editing ? form.subjectExpertise : profile?.subjectExpertise || [])?.map((s, i) => (
                                <span key={i} className="inline-flex items-center gap-1 text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full font-medium">
                                  {s}
                                  {editing && <button onClick={() => setForm(f => ({ ...f, subjectExpertise: f.subjectExpertise.filter((_, idx) => idx !== i) }))}><X className="w-3 h-3" /></button>}
                                </span>
                              ))}
                            </div>
                            {editing && (
                              <div className="flex gap-2">
                                <input value={expertiseInput} onChange={e => setExpertiseInput(e.target.value)}
                                  onKeyDown={e => { if (e.key === 'Enter' && expertiseInput.trim()) { setForm(f => ({ ...f, subjectExpertise: [...(f.subjectExpertise || []), expertiseInput.trim()] })); setExpertiseInput('') }}}
                                  placeholder="Add expertise..." className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                <button onClick={() => { if (expertiseInput.trim()) { setForm(f => ({ ...f, subjectExpertise: [...(f.subjectExpertise || []), expertiseInput.trim()] })); setExpertiseInput('') }}}
                                  className="bg-purple-600 text-white px-3 py-2 rounded-xl hover:bg-purple-700"><Plus className="w-4 h-4" /></button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── EDUCATION TAB ── */}
                {activeTab === 'education' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">Education History</h3>
                        {editing && (
                          <button onClick={addEducation} className="flex items-center gap-1.5 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-primary-100">
                            <Plus className="w-3.5 h-3.5" /> Add
                          </button>
                        )}
                      </div>
                      {(editing ? form.education : profile?.education || [])?.length === 0 ? (
                        <div className="text-center py-8">
                          <GraduationCap className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                          <p className="text-gray-400 text-sm">No education added yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {(editing ? form.education : profile?.education || []).map((edu, i) => (
                            <div key={i} className="border border-gray-100 rounded-xl p-4 relative">
                              {editing && (
                                <button onClick={() => removeEducation(i)} className="absolute top-3 right-3 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                              )}
                              {editing ? (
                                <div className="grid grid-cols-2 gap-3">
                                  <input value={edu.degree} onChange={e => updateEducation(i, 'degree', e.target.value)} placeholder="Degree" className="col-span-2 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                  <input value={edu.institution} onChange={e => updateEducation(i, 'institution', e.target.value)} placeholder="Institution" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                  <input value={edu.year} onChange={e => updateEducation(i, 'year', e.target.value)} placeholder="Year" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                  <input value={edu.grade} onChange={e => updateEducation(i, 'grade', e.target.value)} placeholder="Grade/GPA" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                              ) : (
                                <div>
                                  <h4 className="font-bold text-gray-900 text-sm">{edu.degree || 'Untitled'}</h4>
                                  <p className="text-gray-500 text-xs">{edu.institution} {edu.year && `• ${edu.year}`}</p>
                                  {edu.grade && <p className="text-gray-400 text-xs mt-1">Grade: {edu.grade}</p>}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── SKILLS TAB ── */}
                {activeTab === 'skills' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <h3 className="font-bold text-gray-900 mb-4">Skills</h3>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(editing ? form.skills : profile?.skills || [])?.map((s, i) => (
                          <span key={i} className="inline-flex items-center gap-1 text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full font-medium border border-blue-200">
                            {s}
                            {editing && <button onClick={() => setForm(f => ({ ...f, skills: f.skills.filter((_, idx) => idx !== i) }))}><X className="w-3 h-3 text-blue-400" /></button>}
                          </span>
                        ))}
                      </div>
                      {editing && (
                        <div className="flex gap-2">
                          <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' && skillInput.trim()) { setForm(f => ({ ...f, skills: [...(f.skills || []), skillInput.trim()] })); setSkillInput('') }}}
                            placeholder="Add skill (e.g. React, Python)" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                          <button onClick={() => { if (skillInput.trim()) { setForm(f => ({ ...f, skills: [...(f.skills || []), skillInput.trim()] })); setSkillInput('') }}}
                            className="bg-blue-600 text-white px-3 py-2 rounded-xl hover:bg-blue-700"><Plus className="w-4 h-4" /></button>
                        </div>
                      )}
                    </div>
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <h3 className="font-bold text-gray-900 mb-4">Interests</h3>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(editing ? form.interests : profile?.interests || [])?.map((s, i) => (
                          <span key={i} className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-medium border border-green-200">
                            {s}
                            {editing && <button onClick={() => setForm(f => ({ ...f, interests: f.interests.filter((_, idx) => idx !== i) }))}><X className="w-3 h-3 text-green-400" /></button>}
                          </span>
                        ))}
                      </div>
                      {editing && (
                        <div className="flex gap-2">
                          <input value={interestInput} onChange={e => setInterestInput(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter' && interestInput.trim()) { setForm(f => ({ ...f, interests: [...(f.interests || []), interestInput.trim()] })); setInterestInput('') }}}
                            placeholder="Add interest" className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                          <button onClick={() => { if (interestInput.trim()) { setForm(f => ({ ...f, interests: [...(f.interests || []), interestInput.trim()] })); setInterestInput('') }}}
                            className="bg-green-600 text-white px-3 py-2 rounded-xl hover:bg-green-700"><Plus className="w-4 h-4" /></button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── PROJECTS TAB ── */}
                {activeTab === 'projects' && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-gray-900">My Projects</h3>
                        {editing && (
                          <button onClick={addProject} className="flex items-center gap-1.5 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-primary-100">
                            <Plus className="w-3.5 h-3.5" /> Add Project
                          </button>
                        )}
                      </div>
                      {(editing ? form.projects : profile?.projects || [])?.length === 0 ? (
                        <div className="text-center py-8">
                          <Code className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                          <p className="text-gray-400 text-sm">No projects yet</p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {(editing ? form.projects : profile?.projects || []).map((proj, i) => (
                            <div key={i} className="border border-gray-100 rounded-xl p-4 relative hover:shadow-sm transition-shadow">
                              {editing && (
                                <button onClick={() => removeProject(i)} className="absolute top-3 right-3 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                              )}
                              {editing ? (
                                <div className="grid grid-cols-2 gap-3">
                                  <input value={proj.name} onChange={e => updateProject(i, 'name', e.target.value)} placeholder="Project name" className="col-span-2 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                  <textarea value={proj.description} onChange={e => updateProject(i, 'description', e.target.value)} placeholder="Description" className="col-span-2 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none" rows={2} />
                                  <input value={proj.techStack} onChange={e => updateProject(i, 'techStack', e.target.value)} placeholder="Tech stack" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                  <input value={proj.link} onChange={e => updateProject(i, 'link', e.target.value)} placeholder="Project URL" className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                </div>
                              ) : (
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-bold text-gray-900 text-sm">{proj.name || 'Untitled'}</h4>
                                    {proj.link && <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-primary-600"><ExternalLink className="w-3.5 h-3.5" /></a>}
                                  </div>
                                  <p className="text-gray-600 text-xs leading-relaxed">{proj.description}</p>
                                  {proj.techStack && <p className="text-xs text-primary-600 font-medium mt-1">Tech: {proj.techStack}</p>}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ── MESSAGES TAB ── */}
                {activeTab === 'messages' && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" style={{ height: '70vh' }}>
                    <div className="flex h-full">
                      {/* Conversation list */}
                      <div className={`w-full sm:w-80 border-r border-gray-100 flex flex-col ${selectedChat ? 'hidden sm:flex' : 'flex'}`}>
                        <div className="p-4 border-b border-gray-100 bg-gray-50">
                          <h3 className="font-bold text-gray-900 text-sm">Conversations</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                          {/* Available Contacts */}
                          {contacts.filter(c => !conversations.some(conv => conv.partnerId === c.id)).length > 0 && (
                            <div className="p-3 border-b border-gray-100">
                              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Directory</p>
                              {contacts.filter(c => !conversations.some(conv => conv.partnerId === c.id)).map(c => (
                                <button key={c.id} onClick={() => openChat(c.id, c.name, c.avatar)}
                                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-primary-50 transition-colors text-left mb-1">
                                  <img src={c.avatar || `https://ui-avatars.com/api/?name=${c.name}`} alt={c.name} className="w-9 h-9 rounded-full object-cover border border-gray-200" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-800 truncate">{c.name}</p>
                                    <p className="text-xs text-primary-600 font-medium truncate">{c.role}</p>
                                  </div>
                                  <ChevronRight className="w-4 h-4 text-gray-300" />
                                </button>
                              ))}
                            </div>
                          )}
                          {/* Recent conversations */}
                          {conversations.map(c => (
                            <button key={c.partnerId} onClick={() => openChat(c.partnerId, c.partnerName, c.partnerAvatar)}
                              className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-50 ${selectedChat?.id === c.partnerId ? 'bg-primary-50' : ''}`}>
                              <img src={c.partnerAvatar || `https://ui-avatars.com/api/?name=${c.partnerName}`} alt={c.partnerName} className="w-10 h-10 rounded-full object-cover" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-semibold text-gray-800 truncate">{c.partnerName}</p>
                                  {c.unread > 0 && <span className="w-5 h-5 bg-primary-600 text-white text-[10px] rounded-full flex items-center justify-center font-bold">{c.unread}</span>}
                                </div>
                                <p className="text-xs text-gray-400 truncate">{c.lastMessage}</p>
                              </div>
                            </button>
                          ))}
                          {conversations.length === 0 && contacts.length === 0 && (
                            <div className="p-8 text-center">
                              <MessageSquare className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                              <p className="text-gray-400 text-sm">No conversations yet</p>
                              <p className="text-gray-300 text-xs mt-1">Directory empty</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Chat area */}
                      <div className={`flex-1 flex flex-col ${!selectedChat ? 'hidden sm:flex' : 'flex'}`}>
                        {selectedChat ? (
                          <>
                            <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                              <button onClick={() => { setSelectedChat(null); if (pollRef.current) clearInterval(pollRef.current) }}
                                className="sm:hidden p-1.5 rounded-lg hover:bg-gray-200"><ArrowLeft className="w-4 h-4" /></button>
                              <img src={selectedChat.avatar || `https://ui-avatars.com/api/?name=${selectedChat.name}`} alt={selectedChat.name} className="w-8 h-8 rounded-full" />
                              <div>
                                <p className="text-sm font-bold text-gray-800">{selectedChat.name}</p>
                                <p className="text-xs text-green-500">Online</p>
                              </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
                              {msgLoading ? (
                                <div className="flex items-center justify-center py-12">
                                  <Loader2 className="w-6 h-6 text-primary-600 animate-spin" />
                                </div>
                              ) : messages.length === 0 ? (
                                <div className="text-center py-12">
                                  <MessageSquare className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                                  <p className="text-gray-400 text-sm">Start a conversation!</p>
                                </div>
                              ) : messages.map((m, i) => {
                                const isMine = m.senderId === user?.id
                                return (
                                  <div key={m._id || i} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm ${
                                      isMine ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-white text-gray-800 border border-gray-200 rounded-bl-sm'
                                    }`}>
                                      <p>{m.message}</p>
                                      <p className={`text-[10px] mt-1 ${isMine ? 'text-blue-200' : 'text-gray-400'}`}>
                                        {new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                      </p>
                                    </div>
                                  </div>
                                )
                              })}
                              <div ref={msgEndRef} />
                            </div>
                            <div className="p-3 border-t border-gray-100 bg-white">
                              <div className="flex gap-2">
                                <input value={msgInput} onChange={e => setMsgInput(e.target.value)}
                                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                  placeholder="Type a message..." className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                                <button onClick={sendMessage} disabled={!msgInput.trim()}
                                  className="bg-primary-600 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 disabled:opacity-40 transition-colors">
                                  <Send className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                              <MessageSquare className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                              <p className="text-gray-500 font-semibold">Select a conversation</p>
                              <p className="text-gray-400 text-sm">Choose a user from the directory to start messaging</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* ── ACTIVITY TAB ── */}
                {activeTab === 'activity' && (
                  <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
                    <h3 className="font-bold text-gray-900 mb-6">Recent Activity</h3>
                    {activitiesLoading ? (
                      <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-primary-600 animate-spin" /></div>
                    ) : activities.length === 0 ? (
                      <div className="text-center py-8">
                        <Activity className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                        <p className="text-gray-400 text-sm">No recent activity</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {activities.map((act, i) => (
                          <div key={i} className="flex gap-4">
                            <div className="relative pt-1.5 flex flex-col items-center">
                              <span className="w-8 h-8 rounded-full bg-primary-50 text-xl flex items-center justify-center flex-shrink-0 z-10 box-border border-2 border-white shadow-sm">
                                {act.icon || '📌'}
                              </span>
                              {i < activities.length - 1 && <div className="absolute top-8 bottom-[-24px] left-1/2 w-0.5 bg-gray-100 -translate-x-1/2" />}
                            </div>
                            <div className="flex-1 pb-1">
                              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                                <h4 className="font-bold text-gray-900 text-sm">{act.title}</h4>
                                <span className="text-xs text-gray-400 font-medium whitespace-nowrap">
                                  {new Date(act.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              {act.description && <p className="text-sm text-gray-600 mt-1">{act.description}</p>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── CHATBOT TAB ── */}
                {activeTab === 'chatbot' && (
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" style={{ height: '70vh' }}>
                    <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-primary-600 to-blue-500">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
                          <Star className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-sm">NextStep AI Assistant</h3>
                          <p className="text-blue-200 text-xs">Ask anything about learning & careers</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ height: 'calc(70vh - 130px)' }}>
                      {chatMessages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                            m.role === 'user' ? 'bg-primary-600 text-white rounded-br-sm' : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                          }`}>
                            <p className="whitespace-pre-wrap">{m.content}</p>
                          </div>
                        </div>
                      ))}
                      {chatLoading && (
                        <div className="flex justify-start">
                          <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm">
                            <div className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                              <span className="text-sm text-gray-500">Thinking...</span>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={chatEndRef} />
                    </div>
                    <div className="p-3 border-t border-gray-100">
                      <div className="flex gap-2">
                        <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && sendChat()}
                          placeholder="Ask me anything..." className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                        <button onClick={sendChat} disabled={!chatInput.trim() || chatLoading}
                          className="bg-primary-600 text-white px-4 py-2.5 rounded-xl hover:bg-primary-700 disabled:opacity-40 transition-colors">
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  )
}
