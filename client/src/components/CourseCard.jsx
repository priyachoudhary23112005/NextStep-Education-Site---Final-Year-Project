import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Star, Users, Clock, BarChart2, ArrowRight } from 'lucide-react'

const levelColors = {
  Beginner: 'bg-green-50 text-green-700 border-green-100',
  Intermediate: 'bg-yellow-50 text-yellow-700 border-yellow-100',
  Advanced: 'bg-red-50 text-red-700 border-red-100',
}

const durationMap = { Short: '< 5 hrs', Medium: '5–15 hrs', Long: '15+ hrs' }

export default function CourseCard({ course }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <Link
        to={`/courses/${String(course._id)}`}
          onClick={(e) => {
    if (!course?._id) {
      e.preventDefault()
      console.error("BLOCKED: Course ID missing")
    }
  }}
        className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-shadow duration-400 border border-gray-100 flex flex-col h-full"
      >
        <div className={`h-44 bg-gradient-to-br ${course.thumbnail} flex items-center justify-center relative overflow-hidden`}>
          <motion.span
            className="text-white text-6xl font-black opacity-20"
            whileHover={{ scale: 1.3, rotate: 10 }}
            transition={{ duration: 0.4 }}
          >
            {course.category[0]}
          </motion.span>
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="bg-white/20 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
              {course.badge}
            </span>
          </div>
          {course.price === 0 && (
            <div className="absolute top-3 right-3 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-md">FREE</div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileHover={{ opacity: 1, scale: 1 }}
              className="bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300"
            >
              <ArrowRight className="w-5 h-5 text-primary-600" />
            </motion.div>
          </div>
        </div>
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${levelColors[course.level]}`}>
              {course.level}
            </span>
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">{course.category}</span>
          </div>
          <h3 className="font-bold text-gray-900 text-sm mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors duration-300 flex-1">
            {course.title}
          </h3>
          <p className="text-gray-500 text-xs mb-3">{course.instructor}</p>
          <div className="flex items-center gap-3 mb-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{durationMap[course.duration]}</span>
            <span className="flex items-center gap-1"><Users className="w-3 h-3" />{(course.students / 1000).toFixed(0)}K</span>
            <span className="flex items-center gap-1"><BarChart2 className="w-3 h-3" />{course.level}</span>
          </div>
          <div className="flex items-center gap-1 mb-3">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-bold text-gray-800">{course.rating}</span>
            <span className="text-xs text-gray-400">({(course.students / 1000).toFixed(0)}K)</span>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              {course.price === 0 ? (
                <span className="text-xl font-bold text-green-600">Free</span>
              ) : (
                <>
                  <span className="text-xl font-bold text-gray-900">₹{course.price}</span>
                  <span className="text-xs text-gray-400 line-through">₹{course.originalPrice}</span>
                </>
              )}
            </div>
            {course.price > 0 && (
              <motion.span
                whileHover={{ scale: 1.1 }}
                className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg border border-green-100"
              >
                {Math.round((1 - course.price / course.originalPrice) * 100)}% off
              </motion.span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  )
}