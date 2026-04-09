import { createContext, useContext, useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [isQuizTheme, setIsQuizTheme] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const location = useLocation()

useEffect(() => {
  const onQuiz = location.pathname === '/quiz'
  if (onQuiz && !isQuizTheme) {
    setIsTransitioning(true)
    setTimeout(() => setIsQuizTheme(true), 100)
    setTimeout(() => setIsTransitioning(false), 900)
  } else if (!onQuiz && isQuizTheme) {
    setIsTransitioning(true)
    setTimeout(() => setIsQuizTheme(false), 100)
    setTimeout(() => setIsTransitioning(false), 900)
  }
}, [location.pathname])

  return (
    <ThemeContext.Provider value={{ isQuizTheme, isTransitioning }}>
     {isTransitioning && (
  <motion.div
    className="fixed inset-0 z-[9999] pointer-events-none"
    initial={{ opacity: 0 }}
    animate={{ opacity: [0, 0.3, 0] }}
    transition={{ duration: 0.8, ease: 'easeInOut' }}
    style={{
      background: isQuizTheme
        ? 'radial-gradient(ellipse at center, #4ade8044 0%, transparent 70%)'
        : 'radial-gradient(ellipse at center, #2563eb33 0%, transparent 70%)',
    }}
  />
)}
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => useContext(ThemeContext)