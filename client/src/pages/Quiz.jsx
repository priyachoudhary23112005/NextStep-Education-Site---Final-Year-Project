import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useUser } from '@clerk/clerk-react'
import { useApi } from '../utils/api'
import {
  Trophy, Star, Zap, Target, Brain, ArrowRight,
  ArrowLeft, CheckCircle, XCircle, Clock, Award,
  BookOpen, RotateCcw, ExternalLink, TrendingUp,
  Flame, Medal, ChevronRight, Sparkles, Home,
  ChevronDown, Loader2
} from 'lucide-react'
import { Link } from 'react-router-dom'

// ─── QUIZ CATEGORIES ──────────────────────────────────────────────────────────
const quizCategories = [
  { id: 'programming', label: 'Code Wizard 🧙', category: 'Programming', color: 'from-blue-500 to-cyan-400', bg: 'bg-blue-50', emoji: '💻', desc: 'HTML, CSS, JS, Python & more' },
  { id: 'design', label: 'Design Pro 🎨', category: 'UI/UX Design', color: 'from-violet-500 to-pink-400', bg: 'bg-violet-50', emoji: '🎨', desc: 'Figma, UX principles, visual design' },
  { id: 'datascience', label: 'Data Guru 📊', category: 'Data Science', color: 'from-emerald-500 to-teal-400', bg: 'bg-emerald-50', emoji: '📊', desc: 'ML, statistics, Python, pandas' },
  { id: 'finance', label: 'Money Master 💰', category: 'Finance', color: 'from-amber-500 to-yellow-400', bg: 'bg-amber-50', emoji: '💰', desc: 'DCF, valuation, Excel modeling' },
  { id: 'marketing', label: 'Growth Hacker 🚀', category: 'Digital Marketing', color: 'from-rose-500 to-pink-400', bg: 'bg-rose-50', emoji: '🚀', desc: 'SEO, ads, social media growth' },
  { id: 'cloud', label: 'Cloud Hero ☁️', category: 'Cloud Computing', color: 'from-sky-500 to-blue-400', bg: 'bg-sky-50', emoji: '☁️', desc: 'AWS, Azure, DevOps, Docker' },
  { id: 'business', label: 'Biz Brain 🏆', category: 'Business', color: 'from-orange-500 to-amber-400', bg: 'bg-orange-50', emoji: '🏆', desc: 'Strategy, management, startups' },
  { id: 'languages', label: 'Polyglot 🌍', category: 'Languages', color: 'from-teal-500 to-cyan-400', bg: 'bg-teal-50', emoji: '🌍', desc: 'Spanish, French, Japanese & more' },
  { id: 'photography', label: 'Lens Master 📸', category: 'Photography', color: 'from-fuchsia-500 to-violet-400', bg: 'bg-fuchsia-50', emoji: '📸', desc: 'Composition, lighting, editing' },
  { id: 'fitness', label: 'Fit Pro 💪', category: 'Fitness & Health', color: 'from-green-500 to-emerald-400', bg: 'bg-green-50', emoji: '💪', desc: 'Nutrition, exercise science, wellness' },
]

const TIMER_SECONDS = 30

// ─── CONFETTI COMPONENT ───────────────────────────────────────────────────────
function Confetti() {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 2}s`,
    duration: `${2 + Math.random() * 2}s`,
    color: ['#22c55e', '#84cc16', '#fbbf24', '#f59e0b', '#10b981', '#6ee7b7'][Math.floor(Math.random() * 6)],
    size: `${6 + Math.random() * 8}px`,
    shape: Math.random() > 0.5 ? 'circle' : 'square',
  }))
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map(p => (
        <div key={p.id} className="absolute top-0"
          style={{
            left: p.left, width: p.size, height: p.size,
            background: p.color, borderRadius: p.shape === 'circle' ? '50%' : '2px',
            animation: `confetti-fall ${p.duration} ${p.delay} ease-in forwards`,
          }} />
      ))}
    </div>
  )
}

// ─── BURST TRANSITION ─────────────────────────────────────────────────────────
function BurstTransition({ onComplete }) {
  useEffect(() => {
    const t = setTimeout(onComplete, 2200)
    return () => clearTimeout(t)
  }, [onComplete])

  const trees = ['🌳', '🌲', '🌴', '🌵', '🍀', '🌿', '🪴', '🌱']
  const animals = ['🐸', '🦋', '🐝', '🦜', '🐢', '🦔', '🐿️', '🦊']

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center"
      style={{ background: '#052e16' }}
    >
      {/* Expanding rings */}
      {[0, 1, 2, 3].map(i => (
        <motion.div key={i}
          className="absolute rounded-full border-4 border-green-400"
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: 8, opacity: 0 }}
          transition={{ delay: i * 0.15, duration: 1.2, ease: 'easeOut' }}
          style={{ width: 100, height: 100 }}
        />
      ))}

      {/* Floating trees */}
      {trees.map((tree, i) => (
        <motion.div key={`tree-${i}`} className="absolute text-4xl"
          initial={{ scale: 0, x: 0, y: 0 }}
          animate={{
            scale: [0, 1.5, 1],
            x: (Math.cos(i * 45 * Math.PI / 180) * 200),
            y: (Math.sin(i * 45 * Math.PI / 180) * 200),
            opacity: [0, 1, 1]
          }}
          transition={{ delay: 0.2 + i * 0.08, duration: 0.8, ease: 'backOut' }}
        >
          {tree}
        </motion.div>
      ))}

      {/* Floating animals */}
      {animals.map((animal, i) => (
        <motion.div key={`animal-${i}`} className="absolute text-3xl"
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1.2, 1], opacity: [0, 1, 1],
            x: (Math.cos((i * 45 + 22) * Math.PI / 180) * 280),
            y: (Math.sin((i * 45 + 22) * Math.PI / 180) * 180),
          }}
          transition={{ delay: 0.5 + i * 0.07, duration: 0.7, ease: 'backOut' }}
        >
          {animal}
        </motion.div>
      ))}

      {/* Center content */}
      <motion.div className="text-center z-10"
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.3, duration: 0.7, type: 'spring', stiffness: 200 }}
      >
        <div className="text-8xl mb-4">🎮</div>
        <motion.p className="font-quiz text-4xl font-700 text-green-300"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          Quiz Park!
        </motion.p>
        <motion.p className="text-green-400 text-lg mt-2 font-quiz"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1 }}
        >
          Loading your adventure... 🌿
        </motion.p>
        <motion.div className="flex justify-center gap-2 mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
        >
          {['🌸', '⭐', '🍄', '🦋', '🌈'].map((e, i) => (
            <motion.span key={i} className="text-2xl"
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 0.8, delay: i * 0.15, repeat: Infinity }}
            >
              {e}
            </motion.span>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

// ─── LOADING QUIZ ANIMATION ───────────────────────────────────────────────────
function QuizLoadingAnimation({ category }) {
  const chars = ['🧙', '🦄', '🤖', '🎯', '🧠']
  const [charIdx, setCharIdx] = useState(0)
  const [dots, setDots] = useState('.')

  useEffect(() => {
    const c = setInterval(() => setCharIdx(i => (i + 1) % chars.length), 400)
    const d = setInterval(() => setDots(p => p.length >= 3 ? '.' : p + '.'), 500)
    return () => { clearInterval(c); clearInterval(d) }
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative mb-6">
        <motion.div className="text-8xl" key={charIdx}
          initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {chars[charIdx]}
        </motion.div>
        <motion.div className="absolute -top-2 -right-2 text-2xl"
          animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        >⭐</motion.div>
      </div>
      <motion.p className="font-quiz text-2xl font-600 text-green-800 mb-2"
        animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.5, repeat: Infinity }}
      >
        Crafting your {category} quiz{dots}
      </motion.p>
      <p className="text-green-600 text-sm font-quiz">AI is generating 5 unique questions for you!</p>
      <div className="flex gap-3 mt-6">
        {['🌿', '🍀', '🌱', '🌾', '🌻'].map((e, i) => (
          <motion.span key={i} className="text-xl"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 1, delay: i * 0.2, repeat: Infinity }}
          >{e}</motion.span>
        ))}
      </div>
    </div>
  )
}

// ─── TIMER BAR ────────────────────────────────────────────────────────────────
function TimerBar({ duration, onExpire, timerKey }) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const pct = (timeLeft / duration) * 100
  const color = pct > 60 ? '#22c55e' : pct > 30 ? '#f59e0b' : '#ef4444'

  useEffect(() => {
    setTimeLeft(duration)
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(interval); onExpire(); return 0 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [timerKey])

  return (
    <div className="flex items-center gap-3 mb-4">
      <Clock className="w-4 h-4 flex-shrink-0" style={{ color }} />
      <div className="flex-1 h-3 bg-green-100 rounded-full overflow-hidden">
        <motion.div className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <span className="font-quiz font-600 text-sm w-6" style={{ color }}>{timeLeft}s</span>
    </div>
  )
}

// ─── SCORE CARD ───────────────────────────────────────────────────────────────
function ScoreCard({ category, percentage, icon }) {
  const colors = [
    { min: 80, bg: 'from-emerald-400 to-green-500', text: 'text-emerald-700', label: 'Expert' },
    { min: 60, bg: 'from-blue-400 to-cyan-500', text: 'text-blue-700', label: 'Proficient' },
    { min: 40, bg: 'from-amber-400 to-yellow-500', text: 'text-amber-700', label: 'Learning' },
    { min: 0, bg: 'from-rose-400 to-pink-500', text: 'text-rose-700', label: 'Beginner' },
  ]
  const style = colors.find(c => percentage >= c.min) || colors[3]

  return (
    <motion.div className="relative bg-white rounded-3xl p-5 border-2 border-green-100 shadow-lg overflow-hidden"
      initial={{ scale: 0, rotate: -5 }} animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
    >
      <div className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${style.bg}`} />
      <div className="text-3xl mb-2">{icon}</div>
      <p className="font-quiz font-600 text-gray-800 text-sm mb-1">{category}</p>
      <div className="flex items-end gap-1 mb-2">
        <span className={`font-quiz font-700 text-3xl ${style.text}`}>{percentage}%</span>
        <span className="text-gray-400 text-xs mb-1">knowledge</span>
      </div>
      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden mb-1">
        <motion.div className={`h-full rounded-full bg-gradient-to-r ${style.bg}`}
          initial={{ width: 0 }} animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
        />
      </div>
      <span className={`text-xs font-quiz font-500 ${style.text}`}>{style.label}</span>
    </motion.div>
  )
}

// ─── MAIN QUIZ COMPONENT ──────────────────────────────────────────────────────
export default function Quiz() {
  const { user, isSignedIn } = useUser()
  const api = useApi()

  // Phase: 'burst' | 'select' | 'loading' | 'playing' | 'result' | 'dashboard'
  const [phase, setPhase] = useState('burst')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [selectedOption, setSelectedOption] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [timerKey, setTimerKey] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [quizHistory, setQuizHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [submittedResult, setSubmittedResult] = useState(null)
  const [filterDomain, setFilterDomain] = useState('all')
  const [error, setError] = useState('')

  useEffect(() => {
    if (phase === 'dashboard' && isSignedIn) fetchHistory()
  }, [phase, isSignedIn])

  const fetchHistory = async () => {
    setHistoryLoading(true)
    try {
      const res = await api.get('/api/quiz/history')
      setQuizHistory(res.data)
    } catch (err) { console.error(err) }
    setHistoryLoading(false)
  }

  const handleSelectCategory = async (cat) => {
    setSelectedCategory(cat)
    setPhase('loading')
    setError('')
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/quiz/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: cat.category })
      })
      if (!res.ok) {
  const err = await res.json()
  throw new Error(err.error || 'Failed to generate quiz')
}

      const data = await res.json()
      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions)
        setCurrentQ(0)
        setAnswers({})
        setSelectedOption(null)
        setTimerKey(0)
        setStartTime(Date.now())
        setPhase('playing')
      } else {
        setError('Failed to generate questions. Please try again.')
        setPhase('select')
      }
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setPhase('select')
    }
  }

  const handleOptionSelect = (option) => {
    if (showFeedback) return
    setSelectedOption(option)
    const correct = questions[currentQ]?.correctAnswer
    const isCorrect = option === correct
    setAnswers(prev => ({
      ...prev,
      [currentQ]: { userAnswer: option, isCorrect, correctAnswer: correct }
    }))
    setShowFeedback(true)
    if (isCorrect) {
      setTimeout(() => goNext(), 1200)
    }
  }

  const goNext = () => {
    setShowFeedback(false)
    setSelectedOption(null)
    setTimerKey(k => k + 1)
    if (currentQ < questions.length - 1) {
      setCurrentQ(q => q + 1)
    }
  }

  const goPrev = () => {
    if (currentQ > 0) {
      setShowFeedback(false)
      setSelectedOption(null)
      setTimerKey(k => k + 1)
      setCurrentQ(q => q - 1)
      const prev = answers[currentQ - 1]
      if (prev) setSelectedOption(prev.userAnswer)
    }
  }

  const handleTimerExpire = () => {
    if (!selectedOption) {
      const correct = questions[currentQ]?.correctAnswer
      setAnswers(prev => ({
        ...prev,
        [currentQ]: { userAnswer: null, isCorrect: false, correctAnswer: correct }
      }))
      setShowFeedback(true)
      setTimeout(() => goNext(), 1500)
    }
  }

  const handleStudyTopic = () => {
    const q = questions[currentQ]
    const params = new URLSearchParams({
      question: q.question,
      topic: q.topic || selectedCategory.category,
      category: selectedCategory.category,
    })
    window.open(`/quiz/study?${params.toString()}`, '_blank')
  }

  const handleSubmit = async () => {
    const timeTaken = Math.round((Date.now() - startTime) / 1000)
    const score = Object.values(answers).filter(a => a.isCorrect).length
    const total = questions.length
    const percentage = Math.round((score / total) * 100)

    const payload = {
      category: selectedCategory.category,
      score, total,
      timeTaken,
      questions: questions.map((q, i) => ({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        userAnswer: answers[i]?.userAnswer || null,
        isCorrect: answers[i]?.isCorrect || false,
        explanation: q.explanation,
      }))
    }

    if (percentage >= 60) setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 4000)

    if (isSignedIn) {
      try {
        const res = await api.post('/api/quiz/submit', payload)
        setSubmittedResult(res.data)
      } catch (err) { console.error(err) }
    }
    setPhase('result')
  }

  const q = questions[currentQ]
  const score = Object.values(answers).filter(a => a.isCorrect).length

  // ── SCORECARD data from history ──
  const scoresByCategory = quizHistory.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = []
    acc[r.category].push(r.percentage)
    return acc
  }, {})
  const avgScores = Object.entries(scoresByCategory).map(([cat, scores]) => ({
    category: cat,
    avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    icon: quizCategories.find(c => c.category === cat)?.emoji || '📚',
    attempts: scores.length,
  }))

  // ── BADGES from history ──
  const allBadges = [...new Set(quizHistory.map(r => r.badge).filter(Boolean))]

  const filteredHistory = filterDomain === 'all'
    ? quizHistory
    : quizHistory.filter(r => r.category === filterDomain)

  // ── PARK BG STYLE ──
  const parkBg = {
    background: 'linear-gradient(180deg, #dcfce7 0%, #bbf7d0 40%, #86efac 100%)',
    minHeight: '100vh',
  }

  return (
    <div style={parkBg} className="relative overflow-x-hidden font-quiz">
      {showConfetti && <Confetti />}

      {/* Animated grass strips */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-none z-0">
        <div className="flex justify-around">
          {['🌿','🌱','🍀','🌿','🌱','🍀','🌿','🌱','🍀','🌿','🌱','🍀'].map((g, i) => (
            <span key={i} className="text-2xl animate-grass-wave" style={{ animationDelay: `${i * 0.2}s` }}>{g}</span>
          ))}
        </div>
      </div>

      {/* Floating background decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {['🌤️', '⭐', '🌸', '🦋', '🍄'].map((e, i) => (
          <motion.div key={i} className="absolute text-3xl opacity-20"
            style={{ left: `${10 + i * 18}%`, top: `${5 + (i % 3) * 10}%` }}
            animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
          >{e}</motion.div>
        ))}
      </div>

      <AnimatePresence>
        {phase === 'burst' && (
          <BurstTransition onComplete={() => setPhase('select')} />
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-10 pb-24">

        {/* ── SELECT PHASE ── */}
        <AnimatePresence mode="wait">
          {phase === 'select' && (
            <motion.div key="select"
              initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.5 }}
            >
              {/* Header */}
              <div className="text-center mb-10">
                <motion.div className="text-7xl mb-4 inline-block"
                  animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >🎮</motion.div>
                <h1 className="font-quiz text-5xl font-700 text-green-900 mb-3">Quiz Park</h1>
                <p className="text-green-700 text-lg">Choose your adventure and test your knowledge! 🌿</p>
                {error && (
                  <motion.div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-2xl text-sm inline-flex items-center gap-2"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <XCircle className="w-4 h-4" /> {error}
                  </motion.div>
                )}
                {isSignedIn && (
                  <motion.button
                    onClick={() => setPhase('dashboard')}
                    className="mt-4 ml-4 inline-flex items-center gap-2 bg-green-700 text-white px-5 py-2.5 rounded-2xl font-quiz font-500 hover:bg-green-800 transition-colors shadow-md"
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  >
                    <Trophy className="w-4 h-4" /> My Quiz Dashboard
                  </motion.button>
                )}
              </div>

              {/* Category grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {quizCategories.map((cat, i) => (
                  <motion.button key={cat.id}
                    onClick={() => handleSelectCategory(cat)}
                    className="group bg-white/80 backdrop-blur-sm rounded-3xl p-5 border-2 border-green-100 hover:border-green-400 shadow-sm hover:shadow-xl transition-all text-center"
                    initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06, type: 'spring', stiffness: 200 }}
                    whileHover={{ scale: 1.06, rotate: 1 }} whileTap={{ scale: 0.96 }}
                  >
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl mx-auto mb-3 group-hover:scale-110 transition-transform shadow-md`}>
                      {cat.emoji}
                    </div>
                    <p className="font-quiz font-600 text-gray-800 text-sm leading-tight mb-1">{cat.label}</p>
                    <p className="text-gray-400 text-xs leading-tight">{cat.desc}</p>
                  </motion.button>
                ))}
              </div>

              {/* Fun facts strip */}
              <motion.div className="mt-10 bg-white/60 backdrop-blur-sm rounded-3xl p-5 border border-green-200 text-center"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
                <p className="font-quiz text-green-800 font-500">
                  🎯 5 AI-generated questions per quiz • ⏱️ 30 seconds per question • 🏆 Earn badges • 📊 Track your knowledge
                </p>
              </motion.div>
            </motion.div>
          )}

          {/* ── LOADING PHASE ── */}
          {phase === 'loading' && (
            <motion.div key="loading"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 border-2 border-green-200 shadow-xl"
            >
              <QuizLoadingAnimation category={selectedCategory?.label} />
            </motion.div>
          )}

          {/* ── PLAYING PHASE ── */}
          {phase === 'playing' && q && (
            <motion.div key="playing"
              initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }} transition={{ type: 'spring', stiffness: 200 }}
            >
              {/* Quiz header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedCategory.color} flex items-center justify-center text-2xl shadow-md`}>
                    {selectedCategory.emoji}
                  </div>
                  <div>
                    <p className="font-quiz font-600 text-green-900">{selectedCategory.label}</p>
                    <p className="text-green-600 text-xs">Question {currentQ + 1} of {questions.length}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2 border border-green-200 shadow">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span className="font-quiz font-600 text-green-800">{score} pts</span>
                </div>
              </div>

              {/* Progress dots */}
              <div className="flex gap-2 mb-5 justify-center">
                {questions.map((_, i) => (
                  <motion.div key={i}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      i < currentQ ? 'w-8 bg-green-500' :
                      i === currentQ ? 'w-10 bg-green-700' :
                      'w-2.5 bg-green-200'
                    }`}
                    animate={i === currentQ ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                ))}
              </div>

              {/* Timer */}
              <TimerBar timerKey={timerKey} duration={TIMER_SECONDS} onExpire={handleTimerExpire} />

              {/* Question card */}
              <motion.div className="bg-white/90 backdrop-blur-sm rounded-3xl p-7 border-2 border-green-200 shadow-xl mb-5"
                key={currentQ}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {q.difficulty && (
                  <span className={`inline-block text-xs font-quiz font-600 px-3 py-1 rounded-full mb-4 ${
                    q.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                    q.difficulty === 'medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {q.difficulty === 'easy' ? '🟢' : q.difficulty === 'medium' ? '🟡' : '🔴'} {q.difficulty}
                  </span>
                )}
                <h2 className="font-quiz font-600 text-xl text-gray-900 leading-relaxed mb-6">{q.question}</h2>

                {/* Options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options?.map((option, i) => {
                    const letter = ['A', 'B', 'C', 'D'][i]
                    const isSelected = selectedOption === option
                    const isCorrect = option === q.correctAnswer
                    const isWrong = showFeedback && isSelected && !isCorrect
                    const showCorrect = showFeedback && isCorrect

                    return (
                      <motion.button key={i}
                        onClick={() => handleOptionSelect(option)}
                        disabled={showFeedback}
                        className={`relative flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all font-quiz
                          ${showCorrect ? 'border-green-500 bg-green-50' :
                            isWrong ? 'border-red-400 bg-red-50 animate-shake' :
                            isSelected && !showFeedback ? 'border-green-400 bg-green-50' :
                            'border-gray-200 bg-white hover:border-green-300 hover:bg-green-50/50'}
                          ${showFeedback ? 'cursor-default' : 'cursor-pointer hover:scale-[1.01]'}
                        `}
                        whileHover={!showFeedback ? { scale: 1.02 } : {}}
                        whileTap={!showFeedback ? { scale: 0.98 } : {}}
                      >
                        <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-700 flex-shrink-0
                          ${showCorrect ? 'bg-green-500 text-white' :
                            isWrong ? 'bg-red-400 text-white' :
                            'bg-gray-100 text-gray-600'}`}>
                          {showCorrect ? '✓' : isWrong ? '✗' : letter}
                        </span>
                        <span className="text-sm text-gray-800 flex-1">{option}</span>
                        {showCorrect && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 animate-star-spin" />}
                        {isWrong && <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />}
                      </motion.button>
                    )
                  })}
                </div>

                {/* Feedback explanation */}
                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }} className="mt-4 overflow-hidden"
                    >
                      <div className={`p-4 rounded-2xl border ${answers[currentQ]?.isCorrect ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                        <p className="font-quiz font-500 text-sm mb-1">
                          {answers[currentQ]?.isCorrect ? '🎉 Correct!' : `❌ Correct answer: ${q.correctAnswer}`}
                        </p>
                        <p className="text-gray-600 text-xs leading-relaxed">{q.explanation}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Navigation */}
              <div className="flex items-center justify-between">
                <motion.button onClick={goPrev} disabled={currentQ === 0}
                  className="flex items-center gap-2 bg-white/80 text-green-800 px-5 py-3 rounded-2xl border-2 border-green-200 font-quiz font-500 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow"
                  whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <ArrowLeft className="w-4 h-4" /> Previous
                </motion.button>

                {currentQ === questions.length - 1 ? (
                  <motion.button onClick={handleSubmit}
                    className="flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-2xl font-quiz font-600 hover:bg-green-700 transition-all shadow-lg glow-green"
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    Submit Quiz 🏆
                  </motion.button>
                ) : (
                  <motion.button onClick={goNext}
                    className="flex items-center gap-2 bg-green-600 text-white px-5 py-3 rounded-2xl font-quiz font-500 hover:bg-green-700 transition-all shadow-md"
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    Next <ArrowRight className="w-4 h-4" />
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}

          {/* ── RESULT PHASE ── */}
          {phase === 'result' && (
            <motion.div key="result"
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="space-y-6"
            >
              {/* Result hero */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 border-2 border-green-200 shadow-xl text-center">
                <motion.div className="text-7xl mb-4"
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}>
                  {score === questions.length ? '🏆' : score >= Math.ceil(questions.length * 0.6) ? '⭐' : '💪'}
                </motion.div>
                <h2 className="font-quiz text-3xl font-700 text-green-900 mb-2">
                  {score === questions.length ? 'Perfect Score!' : score >= Math.ceil(questions.length * 0.6) ? 'Great Job!' : 'Keep Practicing!'}
                </h2>
                <div className="flex items-center justify-center gap-3 mb-4">
                  <span className="font-quiz text-6xl font-700 text-green-700">{score}</span>
                  <span className="font-quiz text-2xl text-gray-400">/ {questions.length}</span>
                </div>
                {submittedResult?.badge && (
                  <motion.div className="inline-flex items-center gap-2 bg-amber-50 border-2 border-amber-200 text-amber-800 px-5 py-2 rounded-full font-quiz font-600 text-lg mb-4"
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}>
                    {submittedResult.badge}
                  </motion.div>
                )}
                <p className="text-green-600 font-quiz">{selectedCategory?.label} • {Math.round((score / questions.length) * 100)}% Score</p>
              </div>

              {/* Question review */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-green-200 shadow-xl">
                <h3 className="font-quiz font-600 text-green-900 text-lg mb-5">📋 Question Review</h3>
                <p className="text-green-600 text-xs font-quiz mb-4">💡 Click any question to load detailed study material</p>
                <div className="space-y-4">
                  {questions.map((q, i) => {
                    const ans = answers[i]
                    return (
                      <ReviewQuestionCard
                        key={i}
                        q={q}
                        i={i}
                        ans={ans}
                        selectedCategory={selectedCategory}
                      />
                    )
                  })}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button onClick={() => setPhase('select')}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-4 rounded-2xl font-quiz font-600 text-lg hover:bg-green-700 transition-all shadow-lg"
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <RotateCcw className="w-5 h-5" /> Try Another Quiz
                </motion.button>
                <motion.button onClick={() => { setPhase('dashboard') }}
                  className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-green-300 text-green-800 py-4 rounded-2xl font-quiz font-600 text-lg hover:bg-green-50 transition-all shadow"
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Trophy className="w-5 h-5" /> View Dashboard
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* ── DASHBOARD PHASE ── */}
          {phase === 'dashboard' && (
            <motion.div key="dashboard"
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="space-y-6"
            >
              {/* Dashboard header */}
              <div className="bg-gradient-to-br from-green-700 to-emerald-600 rounded-3xl p-7 text-white relative overflow-hidden shadow-xl">
                <div className="absolute right-4 top-4 text-6xl opacity-20">🏆</div>
                <div className="flex items-center gap-4 mb-4">
                  {isSignedIn && <img src={user?.imageUrl} alt="" className="w-14 h-14 rounded-2xl border-2 border-white/30 object-cover" />}
                  <div>
                    <p className="text-green-200 font-quiz text-sm">Quiz Park Dashboard 🎮</p>
                    <h2 className="font-quiz font-700 text-2xl text-white">{isSignedIn ? user?.firstName : 'Guest'}</h2>
                    <p className="text-green-200 text-xs font-quiz">{quizHistory.length} quizzes completed</p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Quizzes', value: quizHistory.length, icon: '🎯' },
                    { label: 'Avg Score', value: `${quizHistory.length > 0 ? Math.round(quizHistory.reduce((s, r) => s + r.percentage, 0) / quizHistory.length) : 0}%`, icon: '⭐' },
                    { label: 'Best Score', value: `${quizHistory.length > 0 ? Math.max(...quizHistory.map(r => r.percentage)) : 0}%`, icon: '🏆' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-3 text-center border border-white/20">
                      <p className="text-2xl mb-1">{stat.icon}</p>
                      <p className="font-quiz font-700 text-xl text-white">{stat.value}</p>
                      <p className="font-quiz text-green-200 text-xs">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Badges */}
              {allBadges.length > 0 && (
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-green-200 shadow-xl">
                  <h3 className="font-quiz font-600 text-green-900 text-lg mb-4">🎖️ Your Badges</h3>
                  <div className="flex flex-wrap gap-3">
                    {allBadges.map((badge, i) => (
                      <motion.div key={i}
                        className="bg-amber-50 border-2 border-amber-200 text-amber-800 px-4 py-2 rounded-2xl font-quiz font-500 text-sm"
                        initial={{ scale: 0 }} animate={{ scale: 1 }}
                        transition={{ delay: i * 0.1, type: 'spring', stiffness: 300 }}
                        whileHover={{ scale: 1.05, rotate: 2 }}
                      >
                        {badge}
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Knowledge Score Cards */}
              {avgScores.length > 0 && (
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-green-200 shadow-xl">
                  <h3 className="font-quiz font-600 text-green-900 text-lg mb-2">📊 Knowledge Score Card</h3>
                  <p className="text-green-600 text-sm font-quiz mb-5">Your average performance across all categories</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {avgScores.map((s, i) => (
                      <ScoreCard key={i} category={s.category} percentage={s.avg} icon={s.icon} />
                    ))}
                  </div>
                  <div className="mt-4 flex justify-center">
                    <Link to="/courses"
                      className="inline-flex items-center gap-2 bg-green-600 text-white px-6 py-3 rounded-2xl font-quiz font-500 hover:bg-green-700 transition-all shadow-md">
                      📚 Study More Courses <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              )}

              {/* History */}
              <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 border-2 border-green-200 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-quiz font-600 text-green-900 text-lg">📜 Quiz History</h3>
                  <select value={filterDomain} onChange={e => setFilterDomain(e.target.value)}
                    className="text-sm border-2 border-green-200 rounded-xl px-3 py-1.5 bg-white font-quiz focus:outline-none focus:border-green-400">
                    <option value="all">All Categories</option>
                    {quizCategories.map(c => <option key={c.id} value={c.category}>{c.label}</option>)}
                  </select>
                </div>

                {historyLoading ? (
                  <div className="text-center py-10"><div className="text-4xl animate-bounce-fun">🎯</div><p className="text-green-600 font-quiz mt-2">Loading history...</p></div>
                ) : filteredHistory.length === 0 ? (
                  <div className="text-center py-10">
                    <div className="text-5xl mb-3">🌱</div>
                    <p className="font-quiz text-green-700 font-500">No quizzes taken yet!</p>
                    <p className="text-green-500 text-sm font-quiz">Start your first quiz adventure 🎮</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredHistory.map((r, i) => {
                      const cat = quizCategories.find(c => c.category === r.category)
                      return (
                        <motion.div key={i}
                          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          className="flex items-center gap-4 p-4 bg-green-50/80 rounded-2xl border border-green-100 hover:bg-green-100/60 transition-colors"
                        >
                          <div className="text-2xl flex-shrink-0">{cat?.emoji || '📚'}</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-quiz font-600 text-gray-800 text-sm truncate">{r.category}</p>
                            <p className="text-xs text-gray-400 font-quiz">{new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-quiz font-700 text-lg text-green-700">{r.score}/{r.total}</p>
                            <p className="text-xs text-gray-400 font-quiz">{r.percentage}%</p>
                          </div>
                          <span className={`text-xs font-quiz font-500 px-3 py-1.5 rounded-full flex-shrink-0 ${
                            r.percentage >= 80 ? 'bg-green-100 text-green-700' :
                            r.percentage >= 60 ? 'bg-blue-100 text-blue-700' :
                            r.percentage >= 40 ? 'bg-amber-100 text-amber-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {r.badge?.split(' ').slice(1).join(' ') || 'Taken'}
                          </span>
                        </motion.div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <motion.button onClick={() => setPhase('select')}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-4 rounded-2xl font-quiz font-600 text-lg hover:bg-green-700 transition-all shadow-lg"
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Zap className="w-5 h-5" /> Take New Quiz
                </motion.button>
                <Link to="/dashboard/student"
                  className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-green-300 text-green-800 py-4 rounded-2xl font-quiz font-600 text-lg hover:bg-green-50 transition-all shadow">
                  <Home className="w-5 h-5" /> Go to Dashboard
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// ─── REVIEW QUESTION CARD — navigates to study page ──────────────────
function ReviewQuestionCard({ q, i, ans, selectedCategory }) {
  const studyUrl = `/quiz/study?question=${encodeURIComponent(q.question)}&topic=${encodeURIComponent(q.topic || selectedCategory?.category || '')}&category=${encodeURIComponent(selectedCategory?.category || '')}`

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: i * 0.1 }}
      className={`rounded-2xl border-2 overflow-hidden ${ans?.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
    >
      <div className="p-4">
        <div className="flex items-start gap-3 mb-2">
          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${ans?.isCorrect ? 'bg-green-500' : 'bg-red-400'}`}>
            {ans?.isCorrect ? '✓' : '✗'}
          </span>
          <p className="font-quiz font-500 text-gray-800 text-sm flex-1">{q.question}</p>
        </div>
        {!ans?.isCorrect && (
          <div className="ml-10 space-y-1">
            <p className="text-xs text-red-600">Your answer: <span className="font-600">{ans?.userAnswer || 'No answer (timed out)'}</span></p>
            <p className="text-xs text-green-700">Correct: <span className="font-600">{q.correctAnswer}</span></p>
          </div>
        )}
        <p className="ml-10 text-xs text-gray-500 mt-1 leading-relaxed">{q.explanation}</p>
        <div className="ml-10 mt-3">
          <Link
            to={studyUrl}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-sm bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-200 hover:border-amber-400 hover:shadow-md"
          >
            <BookOpen className="w-3.5 h-3.5" />
            📖 Study Topic
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
