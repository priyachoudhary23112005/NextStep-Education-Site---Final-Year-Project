import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Target, Zap, Clock, Briefcase, BookOpen, Loader, Star, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchCourses } from '../../utils/courseData'

export default function CareerPath({ profile, enrollments }) {
  const [selectedGoal, setSelectedGoal] = useState('')
  const [customGoal, setCustomGoal] = useState('')
  const [roadmap, setRoadmap] = useState(null)
  const [loading, setLoading] = useState(false)
  const [courses, setCourses] = useState([])

  useEffect(() => {
    const loadCourses = async () => {
      const data = await fetchCourses()
      setCourses(data)
    }
    loadCourses()
  }, [])

  const enrolledCourseIds = enrollments?.map(e => e.courseId) || []

  const enrolledCourseTitles = courses
    .filter(c => enrolledCourseIds.includes(c._id))
    .map(c => c.title)

  const generateRoadmap = async () => {
    const goal = customGoal.trim() || selectedGoal
    if (!goal) return

    setLoading(true)
    setRoadmap(null)

    const userContext = `
User interests: ${profile?.interests?.join(', ') || 'Not specified'}
Currently enrolled in: ${enrolledCourseTitles.join(', ') || 'No courses yet'}
Career goal: ${goal}

Available courses:
${courses.map(c => `- ${c.title}`).join('\n')}
`

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: userContext }],
        }),
      })

      const data = await res.json()
      const parsed = JSON.parse(data.reply)
      setRoadmap(parsed)

    } catch (err) {
      console.error(err)
    }

    setLoading(false)
  }

  return (
    <div>
      <h2>AI Career Path Generator</h2>

      <input
        value={customGoal}
        onChange={(e) => setCustomGoal(e.target.value)}
        placeholder="Enter career goal"
      />

      <button onClick={generateRoadmap}>
        {loading ? 'Generating...' : 'Generate'}
      </button>

      {roadmap && (
        <div>
          <h3>{roadmap.title}</h3>

          {roadmap.steps?.map((step, i) => {
            const matched = courses.find(c =>
              c.title.toLowerCase().includes(step.title.toLowerCase())
            )

            return (
              <div key={i}>
                <h4>{step.title}</h4>

                {matched && (
                  <Link to={`/courses/${matched._id}`}>
                    {matched.title}
                  </Link>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}