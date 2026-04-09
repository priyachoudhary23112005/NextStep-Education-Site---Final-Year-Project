import { useState, useEffect, useRef, useCallback } from 'react'
import { useUser } from '@clerk/clerk-react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User, Briefcase, GraduationCap, Code2, FolderGit2,
  Sparkles, Plus, Trash2, ChevronDown, ChevronUp,
  Download, Eye, Save, Check, Loader2, X, FileText,
  Wand2, LayoutTemplate, ArrowRight, ArrowLeft, ExternalLink,
  Edit3, FileDown
} from 'lucide-react'
import api from '../utils/api'

const STEPS = [
  { id: 'template', label: 'Template', icon: LayoutTemplate, desc: 'Choose your style' },
  { id: 'personal', label: 'Personal Info', icon: User, desc: 'Basic details' },
  { id: 'skills', label: 'Skills', icon: Code2, desc: 'Your expertise' },
  { id: 'experience', label: 'Experience', icon: Briefcase, desc: 'Work history' },
  { id: 'education', label: 'Education', icon: GraduationCap, desc: 'Academic background' },
  { id: 'projects', label: 'Projects', icon: FolderGit2, desc: 'Your work' },
  { id: 'preview', label: 'Preview & Export', icon: Eye, desc: 'Final review' },
]

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    desc: 'Two-column, colored header, accent sidebar — perfect for tech & corporate roles',
    accent: '#2563eb',
    preview: 'modern',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    desc: 'Single column, all white, typography-focused — for creatives & academics',
    accent: '#111827',
    preview: 'minimal',
  },
  {
    id: 'creative',
    name: 'Creative',
    desc: 'Bold gradient header, timeline experience — stand out for design & startup roles',
    accent: '#7c3aed',
    preview: 'creative',
  },
]

const emptyExperience = () => ({ jobTitle: '', company: '', duration: '', description: '', bullets: [] })
const emptyProject = () => ({ name: '', techStack: '', description: '', bullets: [] })
const emptyEducation = () => ({ degree: '', institution: '', year: '', grade: '' })

const defaultData = {
  name: 'My Resume',
  template: 'modern',
  personalInfo: { fullName: '', email: '', phone: '', location: '', linkedin: '', portfolio: '', summary: '' },
  skills: [],
  experience: [emptyExperience()],
  education: [emptyEducation()],
  projects: [emptyProject()],
}

export default function ResumeBuilder() {
  const { isSignedIn, user, isLoaded } = useUser()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [data, setData] = useState(defaultData)
  const [resumeId, setResumeId] = useState(null)
  const [saveStatus, setSaveStatus] = useState('idle')
  const [skillInput, setSkillInput] = useState('')
  const [aiLoading, setAiLoading] = useState({})
  const [aiSuggestions, setAiSuggestions] = useState({})
  const [resumeList, setResumeList] = useState([])
  const [showResumeList, setShowResumeList] = useState(false)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [docLoading, setDocLoading] = useState(false)
  const [PDFComponents, setPDFComponents] = useState(null)
  const saveTimerRef = useRef(null)
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    if (isLoaded && !isSignedIn) navigate('/')
  }, [isLoaded, isSignedIn, navigate])

  useEffect(() => {
    const load = async () => {
      if (!isLoaded) return
      try {
        const { data: list } = await api.get('/api/resume')
        setResumeList(list)
        if (list.length > 0) {
          const { data: full } = await api.get(`/api/resume/${list[0]._id}`)
          setData({ ...defaultData, ...full })
          setResumeId(full._id)
        } else {
          const { data: created } = await api.post('/api/resume', { name: 'My Resume' })
          setResumeId(created._id)
        }
        hasLoadedRef.current = true
      } catch {
        hasLoadedRef.current = true
      }
    }
    if (isSignedIn && isLoaded && !hasLoadedRef.current) load()
  }, [isSignedIn, isLoaded])

  const triggerAutosave = useCallback((newData) => {
    if (!resumeId || !hasLoadedRef.current) return
    setSaveStatus('saving')
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(async () => {
      try {
        await api.put(`/api/resume/${resumeId}`, newData)
        setSaveStatus('saved')
        setTimeout(() => setSaveStatus('idle'), 2500)
      } catch {
        setSaveStatus('error')
      }
    }, 1200)
  }, [resumeId])

  const updateData = (updates) => {
    const newData = { ...data, ...updates }
    setData(newData)
    triggerAutosave(newData)
  }

  const updatePersonal = (field, value) => {
    const newData = { ...data, personalInfo: { ...data.personalInfo, [field]: value } }
    setData(newData)
    triggerAutosave(newData)
  }

  const updateExperience = (idx, field, value) => {
    const exp = data.experience.map((e, i) => i === idx ? { ...e, [field]: value } : e)
    updateData({ experience: exp })
  }

  const updateProject = (idx, field, value) => {
    const proj = data.projects.map((p, i) => i === idx ? { ...p, [field]: value } : p)
    updateData({ projects: proj })
  }

  const updateEducation = (idx, field, value) => {
    const edu = data.education.map((e, i) => i === idx ? { ...e, [field]: value } : e)
    updateData({ education: edu })
  }

  const addSkill = (e) => {
    if (e.key === 'Enter' && skillInput.trim()) {
      if (!data.skills.includes(skillInput.trim())) {
        updateData({ skills: [...data.skills, skillInput.trim()] })
      }
      setSkillInput('')
    }
  }

  const removeSkill = (skill) => updateData({ skills: data.skills.filter(s => s !== skill) })

  const addBullet = (type, idx, text) => {
    if (type === 'experience') {
      const exp = data.experience.map((e, i) => i === idx ? { ...e, bullets: [...e.bullets, { text }] } : e)
      updateData({ experience: exp })
    } else {
      const proj = data.projects.map((p, i) => i === idx ? { ...p, bullets: [...p.bullets, { text }] } : p)
      updateData({ projects: proj })
    }
    setAiSuggestions(prev => {
      const key = `${type}-${idx}`
      return { ...prev, [key]: (prev[key] || []).filter(s => s !== text) }
    })
  }

  const removeBullet = (type, idx, bIdx) => {
    if (type === 'experience') {
      const exp = data.experience.map((e, i) => i === idx ? { ...e, bullets: e.bullets.filter((_, bi) => bi !== bIdx) } : e)
      updateData({ experience: exp })
    } else {
      const proj = data.projects.map((p, i) => i === idx ? { ...p, bullets: p.bullets.filter((_, bi) => bi !== bIdx) } : p)
      updateData({ projects: proj })
    }
  }

  const getAISuggestions = async (type, idx) => {
    const key = `${type}-${idx}`
    const item = type === 'experience' ? data.experience[idx] : data.projects[idx]
    const context = type === 'experience'
      ? `Job Title: ${item.jobTitle}, Company: ${item.company}`
      : `Project: ${item.name}, Tech: ${item.techStack}`
    setAiLoading(prev => ({ ...prev, [key]: true }))
    try {
      const { data: res } = await api.post('/api/chat', {
        message: `Generate 4 strong, concise resume bullet points for: ${context}. Return ONLY a JSON array of strings, no explanation, no markdown. Example: ["Developed X", "Led Y", "Improved Z by 30%", "Built W"]`,
        history: []
      })
      const text = res.reply || ''
      const match = text.match(/\[[\s\S]*\]/)
      if (match) {
        const bullets = JSON.parse(match[0])
        setAiSuggestions(prev => ({ ...prev, [key]: bullets }))
      }
    } catch {
      setAiSuggestions(prev => ({ ...prev, [key]: ['Failed to generate suggestions. Try again.'] }))
    }
    setAiLoading(prev => ({ ...prev, [key]: false }))
  }

  const loadPDFLibs = async () => {
    if (PDFComponents) return PDFComponents
    const { pdf, Document, Page, Text, View, StyleSheet, Font, Link } = await import('@react-pdf/renderer')
    const components = { pdf, Document, Page, Text, View, StyleSheet, Font, Link }
    setPDFComponents(components)
    return components
  }

  const downloadPDF = async () => {
    setPdfLoading(true)
    try {
      const libs = await loadPDFLibs()
      const { pdf } = libs
      const doc = buildPDFDocument(libs, data)
      const blob = await pdf(doc).toBlob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${data.personalInfo.fullName || 'resume'}.pdf`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
    }
    setPdfLoading(false)
  }

  const downloadDOC = async () => {
    setDocLoading(true)
    try {
      const p = data.personalInfo
      const html = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${data.name}</title>
<style>
  body { font-family: Arial, sans-serif; font-size: 11pt; color: #333; margin: 40px; }
  h1 { font-size: 22pt; margin: 0 0 4px 0; color: #1a1a1a; }
  h2 { font-size: 13pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 3px; margin: 16px 0 8px 0; text-transform: uppercase; letter-spacing: 1px; }
  .contact { font-size: 9pt; color: #666; margin-bottom: 12px; }
  .summary { font-size: 10pt; color: #555; line-height: 1.6; margin-bottom: 12px; }
  .job-title { font-weight: bold; font-size: 11pt; margin: 0; }
  .company { font-size: 9pt; color: #888; font-style: italic; margin-bottom: 4px; }
  .bullet { font-size: 10pt; margin: 2px 0 2px 16px; color: #444; }
  .skills { font-size: 10pt; color: #444; }
  .edu-title { font-weight: bold; font-size: 11pt; }
  .edu-sub { font-size: 9pt; color: #888; }
</style></head><body>
<h1>${p.fullName || 'Your Name'}</h1>
<p class="contact">${[p.email, p.phone, p.location, p.linkedin, p.portfolio].filter(Boolean).join(' · ')}</p>
${p.summary ? `<h2>Summary</h2><p class="summary">${p.summary}</p>` : ''}
${data.skills.length > 0 ? `<h2>Skills</h2><p class="skills">${data.skills.join(' • ')}</p>` : ''}
${data.experience[0]?.jobTitle ? `<h2>Experience</h2>${data.experience.filter(e => e.jobTitle).map(e => `
<p class="job-title">${e.jobTitle}</p>
<p class="company">${[e.company, e.duration].filter(Boolean).join(' • ')}</p>
${e.description ? `<p class="bullet">${e.description}</p>` : ''}
${e.bullets.map(b => `<p class="bullet">• ${b.text}</p>`).join('')}
`).join('')}` : ''}
${data.education[0]?.degree ? `<h2>Education</h2>${data.education.filter(e => e.degree).map(e => `
<p class="edu-title">${e.degree}</p>
<p class="edu-sub">${[e.institution, e.year, e.grade].filter(Boolean).join(' • ')}</p>
`).join('')}` : ''}
${data.projects[0]?.name ? `<h2>Projects</h2>${data.projects.filter(p => p.name).map(proj => `
<p class="job-title">${proj.name}</p>
${proj.techStack ? `<p class="company">${proj.techStack}</p>` : ''}
${proj.bullets.map(b => `<p class="bullet">• ${b.text}</p>`).join('')}
`).join('')}` : ''}
</body></html>`
      const blob = new Blob(['\ufeff', html], { type: 'application/msword' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${p.fullName || 'resume'}.doc`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error(err)
    }
    setDocLoading(false)
  }

  const switchResume = async (id) => {
    try {
      const { data: full } = await api.get(`/api/resume/${id}`)
      setData({ ...defaultData, ...full })
      setResumeId(full._id)
      setShowResumeList(false)
    } catch {}
  }

  const createNewResume = async () => {
    try {
      const { data: created } = await api.post('/api/resume', { name: `Resume ${resumeList.length + 1}` })
      setResumeList(prev => [created, ...prev])
      setData({ ...defaultData, name: created.name, _id: created._id })
      setResumeId(created._id)
      setShowResumeList(false)
      setStep(0)
    } catch {}
  }

  const deleteCurrentResume = async () => {
    if (resumeList.length <= 1) return
    try {
      await api.delete(`/api/resume/${resumeId}`)
      const remaining = resumeList.filter(r => r._id !== resumeId)
      setResumeList(remaining)
      if (remaining.length > 0) {
        const { data: full } = await api.get(`/api/resume/${remaining[0]._id}`)
        setData({ ...defaultData, ...full })
        setResumeId(full._id)
      }
      setShowResumeList(false)
    } catch {}
  }

  if (!isLoaded || !isSignedIn) return null

  const currentStep = STEPS[step]

  return (
    <div className="min-h-screen bg-[#f0f4ff]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="fixed top-0 left-0 right-0 h-1 bg-gray-200 z-50">
        <motion.div
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500"
          animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-8 pt-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none">Resume Builder</h1>
              <p className="text-xs text-gray-500 mt-0.5">Craft your story</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <SaveIndicator status={saveStatus} />
            <div className="relative">
              <button
                onClick={() => setShowResumeList(!showResumeList)}
                className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 text-sm px-3 py-2 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <FileText className="w-4 h-4" />
                <span className="max-w-28 truncate font-medium">{data.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>
              {showResumeList && (
                <ResumeListDropdown
                  list={resumeList}
                  activeId={resumeId}
                  onSwitch={switchResume}
                  onNew={createNewResume}
                  onDelete={deleteCurrentResume}
                  onClose={() => setShowResumeList(false)}
                />
              )}
            </div>
            <button
              onClick={downloadPDF}
              disabled={pdfLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm px-4 py-2 rounded-xl hover:opacity-90 transition-all shadow-md disabled:opacity-60"
            >
              {pdfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export PDF
            </button>
            <button
              onClick={downloadDOC}
              disabled={docLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm px-4 py-2 rounded-xl hover:opacity-90 transition-all shadow-md disabled:opacity-60"
            >
              {docLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
              Export Doc
            </button>
          </div>
        </div>

        <div className="flex gap-6">
          <aside className="w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sticky top-8">
              <nav className="space-y-1">
                {STEPS.map((s, i) => {
                  const Icon = s.icon
                  const isActive = step === i
                  const isDone = step > i
                  return (
                    <button
                      key={s.id}
                      onClick={() => setStep(i)}
                      className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all duration-200 group ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100'
                          : isDone
                          ? 'hover:bg-green-50'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                        isActive
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 shadow-md'
                          : isDone
                          ? 'bg-green-100'
                          : 'bg-gray-100 group-hover:bg-gray-200'
                      }`}>
                        {isDone && !isActive
                          ? <Check className="w-4 h-4 text-green-600" />
                          : <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                        }
                      </div>
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold leading-none ${isActive ? 'text-blue-700' : isDone ? 'text-green-700' : 'text-gray-700'}`}>
                          {s.label}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5 truncate">{s.desc}</p>
                      </div>
                    </button>
                  )
                })}
              </nav>
            </div>
          </aside>

          <div className="flex-1 min-w-0 flex gap-6">
            <div className="flex-1 min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                >
                  {step === 0 && <TemplateStep data={data} updateData={updateData} />}
                  {step === 1 && <PersonalStep data={data} updatePersonal={updatePersonal} updateData={updateData} />}
                  {step === 2 && <SkillsStep data={data} skillInput={skillInput} setSkillInput={setSkillInput} addSkill={addSkill} removeSkill={removeSkill} />}
                  {step === 3 && <ExperienceStep data={data} updateData={updateData} updateExperience={updateExperience} addBullet={addBullet} removeBullet={removeBullet} getAISuggestions={getAISuggestions} aiLoading={aiLoading} aiSuggestions={aiSuggestions} />}
                  {step === 4 && <EducationStep data={data} updateEducation={updateEducation} updateData={updateData} />}
                  {step === 5 && <ProjectsStep data={data} updateData={updateData} updateProject={updateProject} addBullet={addBullet} removeBullet={removeBullet} getAISuggestions={getAISuggestions} aiLoading={aiLoading} aiSuggestions={aiSuggestions} />}
                  {step === 6 && <PreviewStep data={data} downloadPDF={downloadPDF} downloadDOC={downloadDOC} pdfLoading={pdfLoading} docLoading={docLoading} setStep={setStep} />}
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-between mt-6">
                <button
                  onClick={() => setStep(s => Math.max(0, s - 1))}
                  disabled={step === 0}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 disabled:opacity-40 transition-all"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                {step < STEPS.length - 1 && (
                  <button
                    onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:opacity-90 shadow-md transition-all"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {step !== 6 && (
              <div className="w-80 flex-shrink-0 hidden xl:block">
                <div className="sticky top-8">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Live Preview</p>
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden" style={{ transform: 'scale(0.65)', transformOrigin: 'top left', width: '154%', height: 520, maxHeight: 520 }}>
                    <ResumePreviewMini data={data} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function SaveIndicator({ status }) {
  if (status === 'idle') return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-medium ${
          status === 'saving' ? 'bg-blue-50 text-blue-600' :
          status === 'saved' ? 'bg-green-50 text-green-600' :
          'bg-red-50 text-red-600'
        }`}
      >
        {status === 'saving' && <Loader2 className="w-3 h-3 animate-spin" />}
        {status === 'saved' && <Check className="w-3 h-3" />}
        {status === 'saving' ? 'Saving...' : status === 'saved' ? 'Saved ✓' : 'Save failed'}
      </motion.div>
    </AnimatePresence>
  )
}

function ResumeListDropdown({ list, activeId, onSwitch, onNew, onDelete, onClose }) {
  return (
    <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
      <div className="px-3 py-2 border-b border-gray-100 mb-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">My Resumes</p>
      </div>
      {list.map(r => (
        <button
          key={r._id}
          onClick={() => onSwitch(r._id)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-blue-50 transition-colors ${r._id === activeId ? 'bg-blue-50' : ''}`}
        >
          <FileText className={`w-4 h-4 flex-shrink-0 ${r._id === activeId ? 'text-blue-600' : 'text-gray-400'}`} />
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium truncate ${r._id === activeId ? 'text-blue-700' : 'text-gray-700'}`}>{r.name}</p>
            <p className="text-xs text-gray-400">{r.template}</p>
          </div>
          {r._id === activeId && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
        </button>
      ))}
      <div className="border-t border-gray-100 mt-1 pt-1 px-2 flex gap-2">
        <button onClick={onNew} className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
          <Plus className="w-3.5 h-3.5" /> New Resume
        </button>
        {list.length > 1 && (
          <button onClick={onDelete} className="flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

function SectionCard({ title, icon: Icon, children, accent = 'blue' }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-${accent}-100`}>
          <Icon className={`w-5 h-5 text-${accent}-600`} />
        </div>
        <h2 className="text-base font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function InputField({ label, value, onChange, placeholder, type = 'text', required }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label}{required && <span className="text-red-400 ml-1">*</span>}
      </label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all placeholder:text-gray-300 bg-gray-50 focus:bg-white"
      />
    </div>
  )
}

function TextareaField({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">{label}</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all resize-none placeholder:text-gray-300 bg-gray-50 focus:bg-white"
      />
    </div>
  )
}

function TemplateStep({ data, updateData }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Choose Your Template</h2>
        <p className="text-gray-500 text-sm">Pick a design that matches your personality and target role</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TEMPLATES.map(t => (
          <button
            key={t.id}
            onClick={() => updateData({ template: t.id })}
            className={`relative text-left rounded-2xl border-2 p-4 transition-all duration-200 hover:-translate-y-1 ${
              data.template === t.id
                ? 'border-blue-500 bg-blue-50 shadow-lg shadow-blue-100'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
            }`}
          >
            {data.template === t.id && (
              <div className="absolute top-3 right-3 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                <Check className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className="mb-4 rounded-xl overflow-hidden border border-gray-100 shadow-sm">
              <TemplateThumbnail id={t.id} accent={t.accent} />
            </div>
            <h3 className="font-bold text-gray-900 text-sm">{t.name}</h3>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">{t.desc}</p>
          </button>
        ))}
      </div>
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-800">You can switch templates anytime</p>
            <p className="text-xs text-blue-600 mt-0.5">Your content stays the same — only the design changes</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <label className="block text-xs font-semibold text-gray-600 mb-2">Resume Name</label>
        <input
          value={data.name}
          onChange={e => updateData({ name: e.target.value })}
          placeholder="e.g. Software Engineer Resume"
          className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 bg-gray-50 focus:bg-white transition-all"
        />
        <p className="text-xs text-gray-400 mt-2">This name helps you identify this resume in your list</p>
      </div>
    </div>
  )
}

function TemplateThumbnail({ id, accent }) {
  const bgStyle = { backgroundColor: accent }
  if (id === 'modern') return (
    <div className="h-40 bg-white flex">
      <div className="w-2/5 p-3 flex flex-col" style={{ backgroundColor: accent }}>
        <div className="w-10 h-10 rounded-full bg-white/30 mb-2" />
        <div className="space-y-1.5">
          {[60, 80, 50, 70].map((w, i) => <div key={i} className="h-1.5 rounded bg-white/40" style={{ width: `${w}%` }} />)}
        </div>
        <div className="mt-3 space-y-1">
          {[90, 70, 80].map((w, i) => <div key={i} className="h-1 rounded bg-white/30" style={{ width: `${w}%` }} />)}
        </div>
      </div>
      <div className="flex-1 p-3">
        <div className="h-2 rounded bg-gray-200 mb-3 w-3/4" />
        <div className="space-y-1 mb-3">{[80, 60, 90].map((w, i) => <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />)}</div>
        <div className="h-1.5 w-1/2 rounded mb-2" style={{ backgroundColor: accent + '40' }} />
        <div className="space-y-1">{[70, 85, 60].map((w, i) => <div key={i} className="h-1 rounded bg-gray-100" style={{ width: `${w}%` }} />)}</div>
      </div>
    </div>
  )
  if (id === 'minimal') return (
    <div className="h-40 bg-white p-4">
      <div className="border-b-2 border-gray-900 pb-2 mb-3">
        <div className="h-2.5 rounded bg-gray-800 w-2/5 mb-1" />
        <div className="h-1 rounded bg-gray-300 w-1/2" />
      </div>
      <div className="space-y-2">
        {[1,2].map(s => (
          <div key={s}>
            <div className="h-1.5 rounded bg-gray-700 w-1/3 mb-1" />
            <div className="space-y-0.5">{[80,60,75].map((w,i) => <div key={i} className="h-1 rounded bg-gray-200" style={{ width: `${w}%` }} />)}</div>
          </div>
        ))}
      </div>
    </div>
  )
  return (
    <div className="h-40 bg-white">
      <div className="h-16 flex items-end pb-3 px-3" style={{ background: `linear-gradient(135deg, ${accent}, #ec4899)` }}>
        <div className="w-12 h-12 rounded-2xl bg-white/20 border-2 border-white/50 mb-1" />
        <div className="ml-3 mb-2">
          <div className="h-2 w-20 rounded bg-white/80 mb-1" />
          <div className="h-1 w-16 rounded bg-white/50" />
        </div>
      </div>
      <div className="p-3 space-y-2">
        {[1,2].map(s => (
          <div key={s} className="flex gap-2">
            <div className="w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: accent, marginTop: 2 }} />
            <div className="space-y-1 flex-1">{[80,60].map((w,i) => <div key={i} className="h-1 rounded bg-gray-200" style={{ width: `${w}%` }} />)}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function PersonalStep({ data, updatePersonal, updateData }) {
  const p = data.personalInfo
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Personal Information</h2>
        <p className="text-gray-500 text-sm">This appears at the top of your resume</p>
      </div>
      <SectionCard title="Basic Details" icon={User}>
        <div className="grid grid-cols-2 gap-4">
          <InputField label="Full Name" value={p.fullName} onChange={v => updatePersonal('fullName', v)} placeholder="John Doe" required />
          <InputField label="Email" value={p.email} onChange={v => updatePersonal('email', v)} placeholder="john@email.com" type="email" required />
          <InputField label="Phone" value={p.phone} onChange={v => updatePersonal('phone', v)} placeholder="+91 98765 43210" />
          <InputField label="Location" value={p.location} onChange={v => updatePersonal('location', v)} placeholder="Mumbai, India" />
          <InputField label="LinkedIn URL" value={p.linkedin} onChange={v => updatePersonal('linkedin', v)} placeholder="linkedin.com/in/johndoe" />
          <InputField label="Portfolio / GitHub" value={p.portfolio} onChange={v => updatePersonal('portfolio', v)} placeholder="github.com/johndoe" />
        </div>
      </SectionCard>
      <SectionCard title="Professional Summary" icon={FileText}>
        <TextareaField
          label="Summary"
          value={p.summary}
          onChange={v => updatePersonal('summary', v)}
          placeholder="A brief 2-3 sentence summary of your professional background, key skills, and career goals..."
          rows={4}
        />
        <p className="text-xs text-gray-400 mt-2">Tip: Keep it concise and tailored to the role you're applying for</p>
      </SectionCard>
    </div>
  )
}

function SkillsStep({ data, skillInput, setSkillInput, addSkill, removeSkill }) {
  const categories = ['Programming Languages', 'Frameworks', 'Tools & DevOps', 'Soft Skills', 'Design', 'Databases']
  const quickAdd = (skill) => {
    if (!data.skills.includes(skill)) {
      removeSkill('__none__')
    }
  }
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Skills</h2>
        <p className="text-gray-500 text-sm">Add your technical and soft skills</p>
      </div>
      <SectionCard title="Add Skills" icon={Code2}>
        <div className="flex items-center gap-2 mb-4">
          <input
            value={skillInput}
            onChange={e => setSkillInput(e.target.value)}
            onKeyDown={addSkill}
            placeholder="Type a skill and press Enter..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 bg-gray-50 focus:bg-white transition-all"
          />
          <div className="flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-2.5 py-2 rounded-lg">
            <span>↵</span> Enter
          </div>
        </div>
        {data.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-xl min-h-12">
            {data.skills.map(skill => (
              <motion.span
                key={skill}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="inline-flex items-center gap-1.5 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full"
              >
                {skill}
                <button onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              </motion.span>
            ))}
          </div>
        )}
        <p className="text-xs text-gray-400 mt-2">{data.skills.length} skills added</p>
      </SectionCard>
    </div>
  )
}

function ExperienceStep({ data, updateData, updateExperience, addBullet, removeBullet, getAISuggestions, aiLoading, aiSuggestions }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Work Experience</h2>
        <p className="text-gray-500 text-sm">Add your work history, starting with the most recent</p>
      </div>
      {data.experience.map((exp, idx) => (
        <ExperienceCard
          key={idx} idx={idx} exp={exp}
          updateExperience={updateExperience}
          addBullet={addBullet} removeBullet={removeBullet}
          getAISuggestions={getAISuggestions}
          aiLoading={aiLoading} aiSuggestions={aiSuggestions}
          onRemove={() => updateData({ experience: data.experience.filter((_, i) => i !== idx) })}
          canRemove={data.experience.length > 1}
        />
      ))}
      <button
        onClick={() => updateData({ experience: [...data.experience, emptyExperience()] })}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-blue-200 text-blue-600 rounded-xl text-sm font-semibold hover:border-blue-400 hover:bg-blue-50 transition-all"
      >
        <Plus className="w-4 h-4" /> Add Another Experience
      </button>
    </div>
  )
}

function ExperienceCard({ idx, exp, updateExperience, addBullet, removeBullet, getAISuggestions, aiLoading, aiSuggestions, onRemove, canRemove }) {
  const key = `experience-${idx}`
  const suggestions = aiSuggestions[key] || []
  const loading = aiLoading[key]
  const [newBullet, setNewBullet] = useState('')

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
            <Briefcase className="w-4 h-4 text-blue-600" />
          </div>
          <span className="text-sm font-bold text-gray-800">Experience #{idx + 1}</span>
        </div>
        {canRemove && (
          <button onClick={onRemove} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <InputField label="Job Title" value={exp.jobTitle} onChange={v => updateExperience(idx, 'jobTitle', v)} placeholder="Software Engineer" />
        <InputField label="Company" value={exp.company} onChange={v => updateExperience(idx, 'company', v)} placeholder="Google" />
        <InputField label="Duration" value={exp.duration} onChange={v => updateExperience(idx, 'duration', v)} placeholder="Jan 2023 – Present" />
      </div>
      <TextareaField label="Description" value={exp.description} onChange={v => updateExperience(idx, 'description', v)} placeholder="Brief overview of your role..." rows={2} />
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-gray-600">Bullet Points</label>
          <button
            onClick={() => getAISuggestions('experience', idx)}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-all disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
            AI Suggest
          </button>
        </div>
        <div className="space-y-2 mb-2">
          {exp.bullets.map((b, bIdx) => (
            <div key={bIdx} className="flex items-start gap-2 bg-blue-50 rounded-lg px-3 py-2">
              <span className="text-blue-400 mt-0.5">•</span>
              <span className="text-sm text-gray-700 flex-1">{b.text}</span>
              <button onClick={() => removeBullet('experience', idx, bIdx)} className="text-gray-400 hover:text-red-500 flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={newBullet}
            onChange={e => setNewBullet(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && newBullet.trim()) { addBullet('experience', idx, newBullet.trim()); setNewBullet('') } }}
            placeholder="Type a bullet point and press Enter..."
            className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300 bg-gray-50 focus:bg-white"
          />
        </div>
        {suggestions.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-xs font-semibold text-violet-600 flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Suggestions — click to add</p>
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => addBullet('experience', idx, s)} className="w-full text-left text-xs text-gray-700 bg-violet-50 hover:bg-violet-100 border border-violet-100 rounded-lg px-3 py-2 transition-all flex items-start gap-2">
                <Plus className="w-3 h-3 text-violet-500 flex-shrink-0 mt-0.5" />
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EducationStep({ data, updateEducation, updateData }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Education</h2>
        <p className="text-gray-500 text-sm">Add your academic qualifications</p>
      </div>
      {data.education.map((edu, idx) => (
        <div key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-sm font-bold text-gray-800">Education #{idx + 1}</span>
            </div>
            {data.education.length > 1 && (
              <button onClick={() => updateData({ education: data.education.filter((_, i) => i !== idx) })} className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <InputField label="Degree / Course" value={edu.degree} onChange={v => updateEducation(idx, 'degree', v)} placeholder="B.Tech Computer Science" />
            <InputField label="Institution" value={edu.institution} onChange={v => updateEducation(idx, 'institution', v)} placeholder="IIT Bombay" />
            <InputField label="Year" value={edu.year} onChange={v => updateEducation(idx, 'year', v)} placeholder="2020 – 2024" />
            <InputField label="Grade / CGPA" value={edu.grade} onChange={v => updateEducation(idx, 'grade', v)} placeholder="8.5 CGPA / 85%" />
          </div>
        </div>
      ))}
      <button
        onClick={() => updateData({ education: [...data.education, emptyEducation()] })}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-green-200 text-green-600 rounded-xl text-sm font-semibold hover:border-green-400 hover:bg-green-50 transition-all"
      >
        <Plus className="w-4 h-4" /> Add Another Education
      </button>
    </div>
  )
}

function ProjectsStep({ data, updateData, updateProject, addBullet, removeBullet, getAISuggestions, aiLoading, aiSuggestions }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Projects</h2>
        <p className="text-gray-500 text-sm">Showcase your best work and side projects</p>
      </div>
      {data.projects.map((proj, idx) => (
        <ProjectCard
          key={idx} idx={idx} proj={proj}
          updateProject={updateProject}
          addBullet={addBullet} removeBullet={removeBullet}
          getAISuggestions={getAISuggestions}
          aiLoading={aiLoading} aiSuggestions={aiSuggestions}
          onRemove={() => updateData({ projects: data.projects.filter((_, i) => i !== idx) })}
          canRemove={data.projects.length > 1}
        />
      ))}
      <button
        onClick={() => updateData({ projects: [...data.projects, emptyProject()] })}
        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-violet-200 text-violet-600 rounded-xl text-sm font-semibold hover:border-violet-400 hover:bg-violet-50 transition-all"
      >
        <Plus className="w-4 h-4" /> Add Another Project
      </button>
    </div>
  )
}

function ProjectCard({ idx, proj, updateProject, addBullet, removeBullet, getAISuggestions, aiLoading, aiSuggestions, onRemove, canRemove }) {
  const key = `projects-${idx}`
  const suggestions = aiSuggestions[key] || []
  const loading = aiLoading[key]
  const [newBullet, setNewBullet] = useState('')

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
            <FolderGit2 className="w-4 h-4 text-violet-600" />
          </div>
          <span className="text-sm font-bold text-gray-800">Project #{idx + 1}</span>
        </div>
        {canRemove && (
          <button onClick={onRemove} className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-all">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <InputField label="Project Name" value={proj.name} onChange={v => updateProject(idx, 'name', v)} placeholder="NextStep Platform" />
        <InputField label="Tech Stack" value={proj.techStack} onChange={v => updateProject(idx, 'techStack', v)} placeholder="React, Node.js, MongoDB" />
      </div>
      <TextareaField label="Description" value={proj.description} onChange={v => updateProject(idx, 'description', v)} placeholder="What does this project do?" rows={2} />
      <div className="mt-4">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-gray-600">Bullet Points</label>
          <button
            onClick={() => getAISuggestions('projects', idx)}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-all disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
            AI Suggest
          </button>
        </div>
        <div className="space-y-2 mb-2">
          {proj.bullets.map((b, bIdx) => (
            <div key={bIdx} className="flex items-start gap-2 bg-violet-50 rounded-lg px-3 py-2">
              <span className="text-violet-400 mt-0.5">•</span>
              <span className="text-sm text-gray-700 flex-1">{b.text}</span>
              <button onClick={() => removeBullet('projects', idx, bIdx)} className="text-gray-400 hover:text-red-500 flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={newBullet}
            onChange={e => setNewBullet(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && newBullet.trim()) { addBullet('projects', idx, newBullet.trim()); setNewBullet('') } }}
            placeholder="Type a bullet point and press Enter..."
            className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300 bg-gray-50 focus:bg-white"
          />
        </div>
        {suggestions.length > 0 && (
          <div className="mt-3 space-y-1.5">
            <p className="text-xs font-semibold text-violet-600 flex items-center gap-1"><Sparkles className="w-3 h-3" /> AI Suggestions — click to add</p>
            {suggestions.map((s, i) => (
              <button key={i} onClick={() => addBullet('projects', idx, s)} className="w-full text-left text-xs text-gray-700 bg-violet-50 hover:bg-violet-100 border border-violet-100 rounded-lg px-3 py-2 transition-all flex items-start gap-2">
                <Plus className="w-3 h-3 text-violet-500 flex-shrink-0 mt-0.5" />
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function PreviewStep({ data, downloadPDF, downloadDOC, pdfLoading, docLoading, setStep }) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-1">Preview & Export</h2>
        <p className="text-gray-500 text-sm">Review your resume and download as PDF</p>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="border-b border-gray-100 px-5 py-3 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
            <span className="text-xs text-gray-500 ml-2 font-medium">{data.name}.pdf</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Resume
            </button>
            <button
              onClick={downloadPDF}
              disabled={pdfLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:opacity-90 transition-all disabled:opacity-60"
            >
              {pdfLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Download PDF
            </button>
            <button
              onClick={downloadDOC}
              disabled={docLoading}
              className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold px-4 py-2 rounded-lg hover:opacity-90 transition-all disabled:opacity-60"
            >
              {docLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
              Download Doc
            </button>
          </div>
        </div>
        <div className="p-4 overflow-auto max-h-[600px]">
          <ResumePreviewMini data={data} full />
        </div>
      </div>
    </div>
  )
}

function ResumePreviewMini({ data, full }) {
  const p = data.personalInfo
  const t = data.template

  if (t === 'modern') return <ModernPreview data={data} full={full} />
  if (t === 'minimal') return <MinimalPreview data={data} full={full} />
  return <CreativePreview data={data} full={full} />
}

function ModernPreview({ data, full }) {
  const p = data.personalInfo
  const sz = full ? 'text-sm' : 'text-[9px]'
  const sz2 = full ? 'text-xs' : 'text-[7px]'
  const pad = full ? 'p-0' : 'p-0'

  return (
    <div className="w-full bg-white flex" style={{ minHeight: full ? 'auto' : 520, fontFamily: 'Georgia, serif' }}>
      <div className="w-2/5 flex-shrink-0 p-4" style={{ backgroundColor: '#2563eb' }}>
        <div className="mb-4">
          <div className={`font-bold text-white leading-tight mb-1 ${full ? 'text-lg' : 'text-[11px]'}`}>{p.fullName || 'Your Name'}</div>
          <div className={`text-blue-200 ${sz2}`}>{p.email}</div>
          <div className={`text-blue-200 ${sz2}`}>{p.phone}</div>
          <div className={`text-blue-200 ${sz2}`}>{p.location}</div>
          {p.linkedin && <div className={`text-blue-200 ${sz2} mt-1`}>{p.linkedin}</div>}
        </div>
        {data.skills.length > 0 && (
          <div className="mb-4">
            <div className={`text-white font-bold uppercase tracking-wider mb-2 ${sz2}`}>Skills</div>
            <div className="flex flex-wrap gap-1">
              {data.skills.slice(0, full ? 999 : 8).map((s, i) => (
                <span key={i} className={`bg-blue-500/40 text-white px-1.5 py-0.5 rounded ${sz2}`}>{s}</span>
              ))}
            </div>
          </div>
        )}
        {data.education.length > 0 && data.education[0].degree && (
          <div>
            <div className={`text-white font-bold uppercase tracking-wider mb-2 ${sz2}`}>Education</div>
            {data.education.slice(0, full ? 999 : 2).map((e, i) => e.degree ? (
              <div key={i} className="mb-2">
                <div className={`text-white font-semibold ${sz2}`}>{e.degree}</div>
                <div className={`text-blue-200 ${sz2}`}>{e.institution}</div>
                <div className={`text-blue-300 ${sz2}`}>{e.year} {e.grade && `• ${e.grade}`}</div>
              </div>
            ) : null)}
          </div>
        )}
      </div>
      <div className="flex-1 p-4">
        {p.summary && (
          <div className="mb-3">
            <div className={`font-bold text-blue-700 uppercase tracking-wider border-b border-blue-200 pb-1 mb-2 ${sz2}`}>Summary</div>
            <div className={`text-gray-600 leading-relaxed ${sz2}`}>{p.summary}</div>
          </div>
        )}
        {data.experience.length > 0 && data.experience[0].jobTitle && (
          <div className="mb-3">
            <div className={`font-bold text-blue-700 uppercase tracking-wider border-b border-blue-200 pb-1 mb-2 ${sz2}`}>Experience</div>
            {data.experience.slice(0, full ? 999 : 2).map((e, i) => e.jobTitle ? (
              <div key={i} className="mb-2">
                <div className={`font-bold text-gray-800 ${sz}`}>{e.jobTitle}</div>
                <div className={`text-gray-500 ${sz2}`}>{e.company} {e.duration && `• ${e.duration}`}</div>
                {e.bullets.slice(0, full ? 999 : 2).map((b, bi) => <div key={bi} className={`text-gray-600 ${sz2}`}>• {b.text}</div>)}
              </div>
            ) : null)}
          </div>
        )}
        {data.projects.length > 0 && data.projects[0].name && (
          <div>
            <div className={`font-bold text-blue-700 uppercase tracking-wider border-b border-blue-200 pb-1 mb-2 ${sz2}`}>Projects</div>
            {data.projects.slice(0, full ? 999 : 2).map((p, i) => p.name ? (
              <div key={i} className="mb-2">
                <div className={`font-bold text-gray-800 ${sz}`}>{p.name}</div>
                {p.techStack && <div className={`text-gray-500 italic ${sz2}`}>{p.techStack}</div>}
                {p.bullets.slice(0, full ? 999 : 1).map((b, bi) => <div key={bi} className={`text-gray-600 ${sz2}`}>• {b.text}</div>)}
              </div>
            ) : null)}
          </div>
        )}
      </div>
    </div>
  )
}

function MinimalPreview({ data, full }) {
  const p = data.personalInfo
  const sz = full ? 'text-sm' : 'text-[9px]'
  const sz2 = full ? 'text-xs' : 'text-[7px]'

  return (
    <div className="w-full bg-white p-6" style={{ minHeight: full ? 'auto' : 520, fontFamily: 'Georgia, serif' }}>
      <div className="border-b-2 border-gray-900 pb-3 mb-4">
        <div className={`font-bold text-gray-900 ${full ? 'text-2xl' : 'text-base'}`}>{p.fullName || 'Your Name'}</div>
        <div className={`text-gray-500 mt-1 ${sz2}`}>{[p.email, p.phone, p.location].filter(Boolean).join(' · ')}</div>
        {p.summary && <div className={`text-gray-600 mt-2 leading-relaxed ${sz2}`}>{p.summary}</div>}
      </div>
      {data.skills.length > 0 && (
        <div className="mb-4">
          <div className={`font-bold text-gray-900 uppercase tracking-widest mb-2 ${sz2}`}>Skills</div>
          <div className={`text-gray-600 ${sz2}`}>{data.skills.slice(0, full ? 999 : 10).join(' • ')}</div>
        </div>
      )}
      {data.experience[0]?.jobTitle && (
        <div className="mb-4">
          <div className={`font-bold text-gray-900 uppercase tracking-widest mb-2 ${sz2}`}>Experience</div>
          {data.experience.slice(0, full ? 999 : 2).map((e, i) => e.jobTitle ? (
            <div key={i} className="mb-3">
              <div className="flex justify-between items-baseline">
                <div className={`font-bold text-gray-800 ${sz}`}>{e.jobTitle}</div>
                <div className={`text-gray-500 ${sz2}`}>{e.duration}</div>
              </div>
              <div className={`text-gray-500 italic ${sz2}`}>{e.company}</div>
              {e.bullets.slice(0, full ? 999 : 2).map((b, bi) => <div key={bi} className={`text-gray-600 mt-0.5 ${sz2}`}>– {b.text}</div>)}
            </div>
          ) : null)}
        </div>
      )}
      {data.education[0]?.degree && (
        <div className="mb-4">
          <div className={`font-bold text-gray-900 uppercase tracking-widest mb-2 ${sz2}`}>Education</div>
          {data.education.slice(0, full ? 999 : 2).map((e, i) => e.degree ? (
            <div key={i} className="mb-2">
              <div className={`font-bold text-gray-800 ${sz}`}>{e.degree}</div>
              <div className={`text-gray-500 ${sz2}`}>{e.institution} {e.year && `• ${e.year}`} {e.grade && `• ${e.grade}`}</div>
            </div>
          ) : null)}
        </div>
      )}
      {data.projects[0]?.name && (
        <div>
          <div className={`font-bold text-gray-900 uppercase tracking-widest mb-2 ${sz2}`}>Projects</div>
          {data.projects.slice(0, full ? 999 : 2).map((p, i) => p.name ? (
            <div key={i} className="mb-2">
              <div className={`font-bold text-gray-800 ${sz}`}>{p.name} {p.techStack && <span className={`font-normal text-gray-500 ${sz2}`}>({p.techStack})</span>}</div>
              {p.bullets.slice(0, full ? 999 : 1).map((b, bi) => <div key={bi} className={`text-gray-600 ${sz2}`}>– {b.text}</div>)}
            </div>
          ) : null)}
        </div>
      )}
    </div>
  )
}

function CreativePreview({ data, full }) {
  const p = data.personalInfo
  const sz = full ? 'text-sm' : 'text-[9px]'
  const sz2 = full ? 'text-xs' : 'text-[7px]'

  return (
    <div className="w-full bg-white" style={{ minHeight: full ? 'auto' : 520, fontFamily: 'Arial, sans-serif' }}>
      <div className="p-5" style={{ background: 'linear-gradient(135deg, #7c3aed, #ec4899)' }}>
        <div className={`font-bold text-white ${full ? 'text-2xl' : 'text-sm'}`}>{p.fullName || 'Your Name'}</div>
        <div className={`text-purple-200 mt-1 ${sz2}`}>{[p.email, p.phone, p.location].filter(Boolean).join(' · ')}</div>
        {p.summary && <div className={`text-purple-100 mt-2 leading-relaxed ${sz2}`}>{p.summary}</div>}
      </div>
      <div className="p-4">
        {data.skills.length > 0 && (
          <div className="mb-3">
            <div className={`font-bold text-purple-700 mb-2 ${sz2}`}>● SKILLS</div>
            <div className="flex flex-wrap gap-1">
              {data.skills.slice(0, full ? 999 : 8).map((s, i) => (
                <span key={i} className={`bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full ${sz2}`}>{s}</span>
              ))}
            </div>
          </div>
        )}
        {data.experience[0]?.jobTitle && (
          <div className="mb-3">
            <div className={`font-bold text-purple-700 mb-2 ${sz2}`}>● EXPERIENCE</div>
            {data.experience.slice(0, full ? 999 : 2).map((e, i) => e.jobTitle ? (
              <div key={i} className="flex gap-2 mb-2">
                <div className="w-0.5 bg-purple-200 rounded flex-shrink-0 ml-1" />
                <div>
                  <div className={`font-bold text-gray-800 ${sz}`}>{e.jobTitle}</div>
                  <div className={`text-gray-500 ${sz2}`}>{e.company} {e.duration && `• ${e.duration}`}</div>
                  {e.bullets.slice(0, full ? 999 : 2).map((b, bi) => <div key={bi} className={`text-gray-600 ${sz2}`}>▸ {b.text}</div>)}
                </div>
              </div>
            ) : null)}
          </div>
        )}
        {data.education[0]?.degree && (
          <div className="mb-3">
            <div className={`font-bold text-purple-700 mb-2 ${sz2}`}>● EDUCATION</div>
            {data.education.slice(0, full ? 999 : 2).map((e, i) => e.degree ? (
              <div key={i} className="flex gap-2 mb-2">
                <div className="w-0.5 bg-purple-200 rounded flex-shrink-0 ml-1" />
                <div>
                  <div className={`font-bold text-gray-800 ${sz}`}>{e.degree}</div>
                  <div className={`text-gray-500 ${sz2}`}>{e.institution} {e.year && `• ${e.year}`}</div>
                </div>
              </div>
            ) : null)}
          </div>
        )}
        {data.projects[0]?.name && (
          <div>
            <div className={`font-bold text-purple-700 mb-2 ${sz2}`}>● PROJECTS</div>
            {data.projects.slice(0, full ? 999 : 2).map((p, i) => p.name ? (
              <div key={i} className="flex gap-2 mb-2">
                <div className="w-0.5 bg-purple-200 rounded flex-shrink-0 ml-1" />
                <div>
                  <div className={`font-bold text-gray-800 ${sz}`}>{p.name}</div>
                  {p.techStack && <div className={`text-purple-600 italic ${sz2}`}>{p.techStack}</div>}
                  {p.bullets.slice(0, full ? 999 : 1).map((b, bi) => <div key={bi} className={`text-gray-600 ${sz2}`}>▸ {b.text}</div>)}
                </div>
              </div>
            ) : null)}
          </div>
        )}
      </div>
    </div>
  )
}

function buildPDFDocument(libs, data) {
  const { Document, Page, Text, View, StyleSheet, Font, Link } = libs
  const p = data.personalInfo
  const t = data.template

  try {
    Font.register({
      family: 'Georgia',
      fonts: [
        { src: 'https://fonts.gstatic.com/s/sourceserifpro/v15/neIQzD-0qpwxpaWvjeD0X88SAOeasc8btSo.ttf' },
        { src: 'https://fonts.gstatic.com/s/sourceserifpro/v15/neIXzD-0qpwxpaWvjeD0X88SAOeauXEGbSqqwacqdrKvbQ.ttf', fontWeight: 'bold' },
      ]
    })
  } catch {}

  if (t === 'modern') return buildModernPDF({ Document, Page, Text, View, StyleSheet, Font, Link }, data)
  if (t === 'minimal') return buildMinimalPDF({ Document, Page, Text, View, StyleSheet, Font, Link }, data)
  return buildCreativePDF({ Document, Page, Text, View, StyleSheet, Font, Link }, data)
}

function buildModernPDF({ Document, Page, Text, View, StyleSheet }, data) {
  const p = data.personalInfo
  const styles = StyleSheet.create({
    page: { flexDirection: 'row', backgroundColor: '#ffffff', fontFamily: 'Helvetica' },
    sidebar: { width: '38%', backgroundColor: '#2563eb', padding: 20 },
    main: { flex: 1, padding: 20 },
    name: { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#ffffff', marginBottom: 4 },
    contactText: { fontSize: 8, color: '#bfdbfe', marginBottom: 2 },
    sectionTitle: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: '#ffffff', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, marginTop: 12 },
    skillTag: { fontSize: 7, color: '#ffffff', backgroundColor: '#3b82f6', paddingHorizontal: 6, paddingVertical: 2, marginRight: 4, marginBottom: 4, borderRadius: 3 },
    skillsRow: { flexDirection: 'row', flexWrap: 'wrap' },
    mainSectionTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#2563eb', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6, marginTop: 10, borderBottomWidth: 1, borderBottomColor: '#bfdbfe', paddingBottom: 2 },
    jobTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#1e293b', marginBottom: 1 },
    company: { fontSize: 8, color: '#64748b', marginBottom: 3 },
    bullet: { fontSize: 8, color: '#475569', marginLeft: 8, marginBottom: 1 },
    summary: { fontSize: 8, color: '#475569', lineHeight: 1.5 },
    eduName: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: '#1e293b' },
    eduSub: { fontSize: 7, color: '#94a3b8' },
  })

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.sidebar}>
          <Text style={styles.name}>{p.fullName || 'Your Name'}</Text>
          {p.email && <Text style={styles.contactText}>{p.email}</Text>}
          {p.phone && <Text style={styles.contactText}>{p.phone}</Text>}
          {p.location && <Text style={styles.contactText}>{p.location}</Text>}
          {p.linkedin && <Text style={styles.contactText}>{p.linkedin}</Text>}
          {p.portfolio && <Text style={styles.contactText}>{p.portfolio}</Text>}
          {data.skills.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Skills</Text>
              <View style={styles.skillsRow}>
                {data.skills.map((s, i) => <Text key={i} style={styles.skillTag}>{s}</Text>)}
              </View>
            </>
          )}
          {data.education[0]?.degree && (
            <>
              <Text style={styles.sectionTitle}>Education</Text>
              {data.education.map((e, i) => e.degree ? (
                <View key={i} style={{ marginBottom: 8 }}>
                  <Text style={[styles.eduName, { color: '#fff' }]}>{e.degree}</Text>
                  <Text style={styles.eduSub}>{e.institution}</Text>
                  <Text style={styles.eduSub}>{[e.year, e.grade].filter(Boolean).join(' • ')}</Text>
                </View>
              ) : null)}
            </>
          )}
        </View>
        <View style={styles.main}>
          {p.summary && (
            <>
              <Text style={styles.mainSectionTitle}>Summary</Text>
              <Text style={styles.summary}>{p.summary}</Text>
            </>
          )}
          {data.experience[0]?.jobTitle && (
            <>
              <Text style={styles.mainSectionTitle}>Experience</Text>
              {data.experience.map((e, i) => e.jobTitle ? (
                <View key={i} style={{ marginBottom: 8 }}>
                  <Text style={styles.jobTitle}>{e.jobTitle}</Text>
                  <Text style={styles.company}>{[e.company, e.duration].filter(Boolean).join(' • ')}</Text>
                  {e.description && <Text style={styles.bullet}>{e.description}</Text>}
                  {e.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>• {b.text}</Text>)}
                </View>
              ) : null)}
            </>
          )}
          {data.projects[0]?.name && (
            <>
              <Text style={styles.mainSectionTitle}>Projects</Text>
              {data.projects.map((proj, i) => proj.name ? (
                <View key={i} style={{ marginBottom: 8 }}>
                  <Text style={styles.jobTitle}>{proj.name}</Text>
                  {proj.techStack && <Text style={styles.company}>{proj.techStack}</Text>}
                  {proj.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>• {b.text}</Text>)}
                </View>
              ) : null)}
            </>
          )}
        </View>
      </Page>
    </Document>
  )
}

function buildMinimalPDF({ Document, Page, Text, View, StyleSheet }, data) {
  const p = data.personalInfo
  const styles = StyleSheet.create({
    page: { backgroundColor: '#ffffff', padding: 40, fontFamily: 'Helvetica' },
    name: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#111827', marginBottom: 4 },
    contact: { fontSize: 8, color: '#6b7280', marginBottom: 16 },
    divider: { borderBottomWidth: 2, borderBottomColor: '#111827', marginBottom: 12 },
    sectionTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#111827', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8, marginTop: 14 },
    summary: { fontSize: 9, color: '#4b5563', lineHeight: 1.6, marginBottom: 12 },
    jobTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#1f2937' },
    company: { fontSize: 8, color: '#6b7280', fontStyle: 'italic', marginBottom: 4 },
    bullet: { fontSize: 8, color: '#374151', marginLeft: 8, marginBottom: 1 },
    skills: { fontSize: 9, color: '#374151', lineHeight: 1.6 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    duration: { fontSize: 8, color: '#9ca3af' },
  })

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.name}>{p.fullName || 'Your Name'}</Text>
        <View style={styles.divider} />
        <Text style={styles.contact}>{[p.email, p.phone, p.location, p.linkedin].filter(Boolean).join(' · ')}</Text>
        {p.summary && <Text style={styles.summary}>{p.summary}</Text>}
        {data.skills.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Skills</Text>
            <Text style={styles.skills}>{data.skills.join(' • ')}</Text>
          </>
        )}
        {data.experience[0]?.jobTitle && (
          <>
            <Text style={styles.sectionTitle}>Experience</Text>
            {data.experience.map((e, i) => e.jobTitle ? (
              <View key={i} style={{ marginBottom: 10 }}>
                <View style={styles.row}>
                  <Text style={styles.jobTitle}>{e.jobTitle}</Text>
                  <Text style={styles.duration}>{e.duration}</Text>
                </View>
                <Text style={styles.company}>{e.company}</Text>
                {e.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>– {b.text}</Text>)}
              </View>
            ) : null)}
          </>
        )}
        {data.education[0]?.degree && (
          <>
            <Text style={styles.sectionTitle}>Education</Text>
            {data.education.map((e, i) => e.degree ? (
              <View key={i} style={{ marginBottom: 8 }}>
                <View style={styles.row}>
                  <Text style={styles.jobTitle}>{e.degree}</Text>
                  <Text style={styles.duration}>{e.year}</Text>
                </View>
                <Text style={styles.company}>{[e.institution, e.grade].filter(Boolean).join(' • ')}</Text>
              </View>
            ) : null)}
          </>
        )}
        {data.projects[0]?.name && (
          <>
            <Text style={styles.sectionTitle}>Projects</Text>
            {data.projects.map((proj, i) => proj.name ? (
              <View key={i} style={{ marginBottom: 8 }}>
                <Text style={styles.jobTitle}>{proj.name} {proj.techStack ? `(${proj.techStack})` : ''}</Text>
                {proj.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>– {b.text}</Text>)}
              </View>
            ) : null)}
          </>
        )}
      </Page>
    </Document>
  )
}

function buildCreativePDF({ Document, Page, Text, View, StyleSheet }, data) {
  const p = data.personalInfo
  const styles = StyleSheet.create({
    page: { backgroundColor: '#ffffff', fontFamily: 'Helvetica' },
    header: { backgroundColor: '#7c3aed', padding: 24, paddingBottom: 20 },
    name: { fontSize: 22, fontFamily: 'Helvetica-Bold', color: '#ffffff', marginBottom: 4 },
    contact: { fontSize: 8, color: '#e9d5ff', marginBottom: 2 },
    summary: { fontSize: 9, color: '#f3e8ff', marginTop: 8, lineHeight: 1.5 },
    body: { padding: 20 },
    sectionTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#7c3aed', marginBottom: 8, marginTop: 12 },
    timelineRow: { flexDirection: 'row', marginBottom: 8 },
    timelineLine: { width: 2, backgroundColor: '#e9d5ff', marginRight: 10, marginLeft: 4 },
    jobTitle: { fontSize: 10, fontFamily: 'Helvetica-Bold', color: '#1e293b' },
    company: { fontSize: 8, color: '#64748b', marginBottom: 3 },
    bullet: { fontSize: 8, color: '#475569', marginBottom: 1 },
    skillTag: { fontSize: 7, color: '#7c3aed', backgroundColor: '#f3e8ff', paddingHorizontal: 6, paddingVertical: 2, marginRight: 4, marginBottom: 4, borderRadius: 10 },
    skillsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  })

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{p.fullName || 'Your Name'}</Text>
          <Text style={styles.contact}>{[p.email, p.phone, p.location].filter(Boolean).join(' · ')}</Text>
          {p.summary && <Text style={styles.summary}>{p.summary}</Text>}
        </View>
        <View style={styles.body}>
          {data.skills.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>● SKILLS</Text>
              <View style={styles.skillsRow}>
                {data.skills.map((s, i) => <Text key={i} style={styles.skillTag}>{s}</Text>)}
              </View>
            </>
          )}
          {data.experience[0]?.jobTitle && (
            <>
              <Text style={styles.sectionTitle}>● EXPERIENCE</Text>
              {data.experience.map((e, i) => e.jobTitle ? (
                <View key={i} style={styles.timelineRow}>
                  <View style={styles.timelineLine} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>{e.jobTitle}</Text>
                    <Text style={styles.company}>{[e.company, e.duration].filter(Boolean).join(' • ')}</Text>
                    {e.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>▸ {b.text}</Text>)}
                  </View>
                </View>
              ) : null)}
            </>
          )}
          {data.education[0]?.degree && (
            <>
              <Text style={styles.sectionTitle}>● EDUCATION</Text>
              {data.education.map((e, i) => e.degree ? (
                <View key={i} style={styles.timelineRow}>
                  <View style={styles.timelineLine} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>{e.degree}</Text>
                    <Text style={styles.company}>{[e.institution, e.year, e.grade].filter(Boolean).join(' • ')}</Text>
                  </View>
                </View>
              ) : null)}
            </>
          )}
          {data.projects[0]?.name && (
            <>
              <Text style={styles.sectionTitle}>● PROJECTS</Text>
              {data.projects.map((proj, i) => proj.name ? (
                <View key={i} style={styles.timelineRow}>
                  <View style={styles.timelineLine} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.jobTitle}>{proj.name}</Text>
                    {proj.techStack && <Text style={[styles.company, { color: '#7c3aed' }]}>{proj.techStack}</Text>}
                    {proj.bullets.map((b, bi) => <Text key={bi} style={styles.bullet}>▸ {b.text}</Text>)}
                  </View>
                </View>
              ) : null)}
            </>
          )}
        </View>
      </Page>
    </Document>
  )
}
