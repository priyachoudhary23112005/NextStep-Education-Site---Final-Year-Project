import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, Star, ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import CourseCard from '../components/CourseCard'
import { categories, filterTags } from '../utils/courseData'
import axios from 'axios'
const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
}

const levels = ['Beginner', 'Intermediate', 'Advanced']
const durations = ['Short', 'Medium', 'Long']

function RatingStars({ value, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      {[4.5, 4.0, 3.5, 3.0].map((r) => (
        <label key={r} className="flex items-center gap-2 cursor-pointer group">
          <input
            type="radio"
            name="rating"
            checked={value === r}
            onChange={() => onChange(value === r ? null : r)}
            className="accent-primary-600"
          />
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(r) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
            ))}
            <span className="text-xs text-gray-600 ml-1">{r}+ & up</span>
          </div>
        </label>
      ))}
    </div>
  )
}

function FilterSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gray-100 pb-5 mb-5 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between w-full mb-3 group"
      >
        <span className="font-semibold text-gray-800 text-sm">{title}</span>
        {open ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>
      {open && children}
    </div>
  )
}

export default function Courses() {
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState('all')
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedLevels, setSelectedLevels] = useState([])
  const [selectedDurations, setSelectedDurations] = useState([])
  const [minRating, setMinRating] = useState(null)
  const [priceRange, setPriceRange] = useState([0, 5000])
  const [showMobileFilter, setShowMobileFilter] = useState(false)
  const [sortBy, setSortBy] = useState('popular')
  const [allCourses, setAllCourses] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)

useEffect(() => {
  const getCourses = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/courses')
      setAllCourses(res.data.courses)
      console.log("COURSES DATA:", res.data.courses)
      console.log('ALL COURSES:', allCourses)
    } catch (err) {
      console.error('Error fetching courses:', err)
    } finally {
      setCoursesLoading(false)
    }
  }

  getCourses()
}, [])
console.log('ALL COURSES:', allCourses)

  const toggleItem = (arr, setArr, item) => {
    setArr(arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item])
  }

  const filtered = useMemo(() => {
    let result = [...allCourses]

    if (search.trim()) {
      result = result.filter(c =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.instructor.toLowerCase().includes(search.toLowerCase()) ||
        c.category.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (activeTag !== 'all') {
      result = result.filter(c => c.tags.includes(activeTag))
    }

    if (selectedCategories.length > 0) {
      result = result.filter(c => selectedCategories.includes(c.category))
    }

    if (selectedLevels.length > 0) {
      result = result.filter(c => selectedLevels.includes(c.level))
    }

    if (selectedDurations.length > 0) {
      result = result.filter(c => selectedDurations.includes(c.duration))
    }

    if (minRating) {
      result = result.filter(c => c.rating >= minRating)
    }

    result = result.filter(c => c.price >= priceRange[0] && c.price <= priceRange[1])

    if (sortBy === 'popular') result.sort((a, b) => b.students - a.students)
    else if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating)
    else if (sortBy === 'price-low') result.sort((a, b) => a.price - b.price)
    else if (sortBy === 'price-high') result.sort((a, b) => b.price - a.price)
    else if (sortBy === 'newest') result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    return result
  }, [search, activeTag, selectedCategories, selectedLevels, selectedDurations, minRating, priceRange, sortBy, allCourses])

  const clearAll = () => {
    setSearch('')
    setActiveTag('all')
    setSelectedCategories([])
    setSelectedLevels([])
    setSelectedDurations([])
    setMinRating(null)
    setPriceRange([0, 5000])
    setSortBy('popular')
  }

  const hasActiveFilters = selectedCategories.length > 0 || selectedLevels.length > 0 ||
    selectedDurations.length > 0 || minRating || priceRange[0] > 0 || priceRange[1] < 5000

  const SidebarContent = () => (
    <div>
      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className="w-full mb-4 text-sm text-red-500 hover:text-red-600 font-medium flex items-center justify-center gap-1 border border-red-100 rounded-lg py-2 hover:bg-red-50 transition-colors"
        >
          <X className="w-4 h-4" /> Clear All Filters
        </button>
      )}

      <FilterSection title="Category">
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
          {categories.filter(c => c !== 'All').map((cat) => (
            <label key={cat} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCategories.includes(cat)}
                onChange={() => toggleItem(selectedCategories, setSelectedCategories, cat)}
                className="accent-primary-600 w-4 h-4"
              />
              <span className="text-sm text-gray-600">{cat}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Skill Level">
        <div className="flex flex-col gap-2">
          {levels.map((lvl) => (
            <label key={lvl} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedLevels.includes(lvl)}
                onChange={() => toggleItem(selectedLevels, setSelectedLevels, lvl)}
                className="accent-primary-600 w-4 h-4"
              />
              <span className="text-sm text-gray-600">{lvl}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Duration">
        <div className="flex flex-col gap-2">
          {durations.map((d) => (
            <label key={d} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedDurations.includes(d)}
                onChange={() => toggleItem(selectedDurations, setSelectedDurations, d)}
                className="accent-primary-600 w-4 h-4"
              />
              <span className="text-sm text-gray-600">
                {d === 'Short' ? 'Short (< 5 hrs)' : d === 'Medium' ? 'Medium (5–15 hrs)' : 'Long (15+ hrs)'}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Price Range">
        <div className="px-1">
          <input
            type="range"
            min={0}
            max={5000}
            value={priceRange[1]}
            onChange={(e) => setPriceRange([0, Number(e.target.value)])}
            className="w-full accent-primary-600"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>₹0</span>
            <span className="font-semibold text-primary-600">Up to ₹{priceRange[1]}</span>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Rating" defaultOpen={false}>
        <RatingStars value={minRating} onChange={setMinRating} />
      </FilterSection>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-900 via-primary-700 to-blue-500 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Explore All Courses
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-blue-100 text-lg mb-8"
          >
            1500+ courses across all fields — find your perfect learning path
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto relative"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search courses, instructors, topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl text-gray-800 text-base focus:outline-none focus:ring-2 focus:ring-blue-300 shadow-xl"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            )}
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {filterTags.map((tag) => (
            <button
              key={tag.value}
              onClick={() => setActiveTag(tag.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                activeTag === tag.value
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex gap-8">
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="font-bold text-gray-900 text-base mb-5 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary-600" />
                Filters
              </h2>
              <SidebarContent />
            </div>
          </aside>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div>
                <span className="text-gray-800 font-semibold">{filtered.length} courses</span>
                <span className="text-gray-500 text-sm ml-1">found</span>
                {hasActiveFilters && (
                  <button onClick={clearAll} className="ml-3 text-xs text-red-500 hover:text-red-600 font-medium">
                    Clear filters
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowMobileFilter(true)}
                  className="lg:hidden flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:border-primary-300 transition-colors"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-300 cursor-pointer"
                >
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>

           {coursesLoading ? (
  <div className="flex justify-center py-24">
    <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
  </div>
) : (
  <AnimatePresence mode="wait">
    {filtered.length === 0 ? (
      <motion.div
        key="empty"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-24"
      >
        <div className="text-6xl mb-4">🔍</div>
        <h3 className="text-xl font-bold text-gray-800 mb-2">
          No courses found
        </h3>
        <p className="text-gray-500 mb-4">
          Try adjusting your filters or search term
        </p>
        <button
          onClick={clearAll}
          className="bg-primary-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-primary-700 transition-colors"
        >
          Clear All Filters
        </button>
      </motion.div>
    ) : (
      <motion.div
        key="grid"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
      >
      {filtered.map((course) => {
  if (!course?._id) {
    console.error("INVALID COURSE:", course)
    return null
  }

  return (
    <motion.div key={course._id} variants={fadeUp}>
     <CourseCard course={{ ...course, _id: String(course._id) }} />
    </motion.div>
  )
})}
      </motion.div>
    )}
  </AnimatePresence>
)}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showMobileFilter && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileFilter(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed left-0 top-0 bottom-0 w-80 bg-white z-50 overflow-y-auto p-6 lg:hidden"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-primary-600" /> Filters
                </h2>
                <button onClick={() => setShowMobileFilter(false)} className="p-2 rounded-lg hover:bg-gray-100">
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>
              <SidebarContent />
              <button
                onClick={() => setShowMobileFilter(false)}
                className="w-full mt-4 bg-primary-600 text-white py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors"
              >
                Show {filtered.length} Courses
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}