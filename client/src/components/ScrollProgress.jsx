import { useEffect, useState } from 'react'
import { useTheme } from '../context/ThemeContext'

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0)
  const { isQuizTheme } = useTheme()

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const scrolled = el.scrollTop
      const total = el.scrollHeight - el.clientHeight
      setProgress(total > 0 ? (scrolled / total) * 100 : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-transparent">
      <div
        className="h-full transition-all duration-100 ease-out"
        style={{
          width: `${progress}%`,
          background: isQuizTheme
            ? 'linear-gradient(90deg, #4ade80, #22c55e, #16a34a)'
            : 'linear-gradient(90deg, #60a5fa, #2563eb, #7c3aed)',
          boxShadow: isQuizTheme
            ? '0 0 8px rgba(74,222,128,0.8)'
            : '0 0 8px rgba(96,165,250,0.8)',
        }}
      />
    </div>
  )
}