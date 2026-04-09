import { useEffect, useRef } from 'react'
import { Star } from 'lucide-react'

const reviews = [
  { name: 'Priya Sharma', role: 'Software Engineer', avatar: 'PS', review: 'NextStep completely transformed my career. The courses are world-class and the instructors are incredibly knowledgeable. I landed my dream job within 3 months!', rating: 5, course: 'Full Stack Development' },
  { name: 'Rahul Mehta', role: 'Data Scientist', avatar: 'RM', review: 'The Data Science course was phenomenal. Real-world projects and hands-on experience made all the difference. Highly recommend to anyone serious about learning.', rating: 5, course: 'Data Science & ML' },
  { name: 'Sarah Johnson', role: 'UI/UX Designer', avatar: 'SJ', review: 'I went from zero design knowledge to getting hired as a UX Designer. The structured curriculum and mentor support is unmatched anywhere online.', rating: 5, course: 'UI/UX Design' },
  { name: 'Ahmed Hassan', role: 'Business Analyst', avatar: 'AH', review: 'The Business Analytics course gave me skills I use every single day. The instructors explain complex concepts in the simplest way possible.', rating: 5, course: 'Business Analytics' },
  { name: 'Emily Chen', role: 'Marketing Manager', avatar: 'EC', review: 'Digital Marketing course was exactly what I needed to scale my business. ROI on this course was 10x within the first month of completion.', rating: 5, course: 'Digital Marketing' },
  { name: 'Vikram Patel', role: 'DevOps Engineer', avatar: 'VP', review: 'The Cloud & DevOps course is comprehensive and up-to-date. Got AWS certified right after completing it. Best investment I ever made in my career.', rating: 5, course: 'Cloud & DevOps' },
  { name: 'Lisa Thompson', role: 'Financial Analyst', avatar: 'LT', review: 'Finance course content is exceptional. The case studies from real companies made learning engaging and practical. Worth every penny!', rating: 5, course: 'Financial Analysis' },
  { name: 'Arjun Singh', role: 'Mobile Developer', avatar: 'AS', review: 'Built my first mobile app during the course and published it to the App Store! The step-by-step guidance from instructors was invaluable.', rating: 5, course: 'Mobile App Development' },
]

function ReviewCard({ review }) {
  return (
    <div className="flex-shrink-0 w-80 bg-white rounded-2xl p-6 shadow-md border border-gray-100 mx-3">
      <div className="flex items-center gap-1 mb-3">
        {[...Array(review.rating)].map((_, i) => (
          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
      <p className="text-gray-600 text-sm leading-relaxed mb-4 line-clamp-3">"{review.review}"</p>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          {review.avatar}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-800">{review.name}</p>
          <p className="text-xs text-gray-500">{review.role}</p>
        </div>
        <span className="ml-auto text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full font-medium whitespace-nowrap">
          {review.course}
        </span>
      </div>
    </div>
  )
}

export default function ReviewScroll() {
  const scrollRef = useRef(null)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    let animId
    let pos = 0
    const speed = 0.5

    const animate = () => {
      pos += speed
      if (pos >= el.scrollWidth / 2) pos = 0
      el.scrollLeft = pos
      animId = requestAnimationFrame(animate)
    }

    animId = requestAnimationFrame(animate)

    el.addEventListener('mouseenter', () => cancelAnimationFrame(animId))
    el.addEventListener('mouseleave', () => { animId = requestAnimationFrame(animate) })

    return () => cancelAnimationFrame(animId)
  }, [])

  const doubled = [...reviews, ...reviews]

  return (
    <div
      ref={scrollRef}
      className="flex overflow-x-hidden py-4 cursor-grab select-none"
      style={{ scrollbarWidth: 'none' }}
    >
      {doubled.map((review, i) => (
        <ReviewCard key={i} review={review} />
      ))}
    </div>
  )
}