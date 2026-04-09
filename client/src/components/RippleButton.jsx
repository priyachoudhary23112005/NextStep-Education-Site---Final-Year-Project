import { useRef } from 'react'

export default function RippleButton({ children, className = '', onClick, ...props }) {
  const btnRef = useRef(null)

  const handleClick = (e) => {
    const btn = btnRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const ripple = document.createElement('span')
    const size = Math.max(rect.width, rect.height) * 2
    ripple.style.cssText = `
      position:absolute;
      width:${size}px;
      height:${size}px;
      left:${x - size / 2}px;
      top:${y - size / 2}px;
      background:rgba(255,255,255,0.3);
      border-radius:50%;
      transform:scale(0);
      animation:ripple 0.6s ease-out forwards;
      pointer-events:none;
    `
    btn.style.position = 'relative'
    btn.style.overflow = 'hidden'
    btn.appendChild(ripple)
    setTimeout(() => ripple.remove(), 700)
    if (onClick) onClick(e)
  }

  return (
    <button ref={btnRef} className={className} onClick={handleClick} {...props}>
      {children}
    </button>
  )
}