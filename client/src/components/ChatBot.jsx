import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot, User, Minimize2, Loader } from 'lucide-react'
import { useUser } from '@clerk/clerk-react'
import { fetchCourses } from '../utils/courseData'

export default function ChatBot() {
  const [allCourses, setAllCourses] = useState([])
  const SYSTEM_PROMPT = `You are NextStep AI, a helpful career and learning assistant for the NextStep online education platform. 

Available courses on the platform:
${allCourses.map(c => `- ${c.title} (${c.category}, ${c.level}, ₹${c.price === 0 ? 'Free' : c.price})`).join('\n')}

Your capabilities:
1. Answer questions about courses on NextStep platform
2. Give personalized learning and career advice
3. Generate step-by-step learning roadmaps when asked "what should I learn to become X"
4. Guide users to the right courses on the platform
5. Provide career path suggestions based on interests

Rules:
- Always be helpful, concise and encouraging
- When suggesting courses, only suggest ones from the platform list above
- For roadmaps, be specific: list skills, order, estimated time, job roles
- Keep responses under 200 words unless generating a roadmap
- Format roadmaps clearly with numbered steps`
  const { user } = useUser()
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hi${user ? ' ' + user.firstName : ''}! 👋 I'm NextStep AI. I can help you:\n\n• Find the right courses for you\n• Create a personalized learning roadmap\n• Give career advice\n\nWhat do you want to learn today?`
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
useEffect(() => {
  fetchCourses().then(data => {
    setAllCourses(data || [])
  })
}, [])
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus()
  }, [open, minimized])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const userMessage = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setLoading(true)

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage }],
          systemPrompt: SYSTEM_PROMPT,
        }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again!' }])
    }
    setLoading(false)
  }

  const quickPrompts = [
    '🗺️ Give me a roadmap to become a web developer',
    '📚 What free courses do you have?',
    '💼 How do I start a career in data science?',
    '🎯 What should I learn first as a beginner?',
  ]

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[350px] sm:w-[380px] bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
            style={{ maxHeight: minimized ? '60px' : '520px', transition: 'max-height 0.3s ease' }}
          >
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary-700 to-primary-600 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">NextStep AI</p>
                  <p className="text-blue-200 text-xs">Career & Learning Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => setMinimized(!minimized)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                  <Minimize2 className="w-4 h-4 text-white" />
                </button>
                <button onClick={() => setOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors">
                  <X className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {!minimized && (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50" style={{ maxHeight: '320px' }}>
                  {messages.map((msg, i) => (
                    <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                        msg.role === 'assistant' ? 'bg-primary-600' : 'bg-gray-300'
                      }`}>
                        {msg.role === 'assistant'
                          ? <Bot className="w-4 h-4 text-white" />
                          : <User className="w-3.5 h-3.5 text-gray-600" />}
                      </div>
                      <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'assistant'
                          ? 'bg-white text-gray-800 border border-gray-100 shadow-sm rounded-tl-sm'
                          : 'bg-primary-600 text-white rounded-tr-sm'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="flex gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3">
                        <Loader className="w-4 h-4 text-primary-600 animate-spin" />
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {messages.length <= 1 && (
                  <div className="px-3 pb-2 bg-gray-50">
                    <p className="text-xs text-gray-400 mb-2">Quick prompts:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((prompt, i) => (
                        <button key={i} onClick={() => { setInput(prompt); inputRef.current?.focus() }}
                          className="text-xs bg-white border border-gray-200 text-gray-600 px-2.5 py-1.5 rounded-lg hover:border-primary-300 hover:text-primary-600 transition-colors">
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-3 bg-white border-t border-gray-100 flex gap-2">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && sendMessage()}
                    placeholder="Ask me anything..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                  />
                  <button onClick={sendMessage} disabled={loading || !input.trim()}
                    className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white p-2.5 rounded-xl transition-colors">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => { setOpen(!open); setMinimized(false) }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-4 sm:right-6 z-50 w-14 h-14 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full shadow-xl flex items-center justify-center hover:shadow-2xl transition-shadow"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                <X className="w-6 h-6 text-white" />
              </motion.div>
            : <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                <MessageCircle className="w-6 h-6 text-white" />
              </motion.div>
          }
        </AnimatePresence>
        {!open && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
        )}
      </motion.button>
    </>
  )
}