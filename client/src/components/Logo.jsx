import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'

export default function Logo({ size = 'md', white = false }) {
  const { isQuizTheme } = useTheme()
  const sizes = {
    sm: { box: 28, text: 'text-base' },
    md: { box: 36, text: 'text-xl' },
    lg: { box: 44, text: 'text-2xl' },
  }
  const s = sizes[size]
  const bgColor = white ? '#f59e0b' : isQuizTheme ? '#16a34a' : '#2563eb'
  const textColor = white ? '#ffffff' : isQuizTheme ? '#16a34a' : '#1d4ed8'
  const sparkColor = white ? '#fde68a' : '#f59e0b'

  return (
    <Link to="/" className="flex items-center gap-2 group select-none">
      <svg
        width={s.box}
        height={s.box}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 group-hover:scale-110"
      >
        <rect width="44" height="44" rx="12" fill={bgColor} />
        <path
          d="M12 30 L22 14 L32 30"
          stroke="white"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M16 24 L28 24"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="22" cy="13" r="2.5" fill="white" />
        <path
          d="M33 10 L35 8 M35 8 L33 6 M35 8 L37 10 M35 8 L37 6"
          stroke={sparkColor}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="35" cy="8" r="1.2" fill={sparkColor} opacity="0.9" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-black ${s.text} tracking-tight transition-colors duration-500`}
          style={{ color: textColor }}
        >
          Next
          <span style={{ color: white ? '#fde68a' : isQuizTheme ? '#4ade80' : '#60a5fa' }}>
            Step
          </span>
        </span>
        <span
          className="text-[9px] font-semibold tracking-widest uppercase opacity-70"
          style={{ color: white ? '#cbd5e1' : isQuizTheme ? '#16a34a' : '#2563eb' }}
        >
          Education
        </span>
      </div>
    </Link>
  )
}