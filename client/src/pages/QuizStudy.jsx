import { useEffect, useState,useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BookOpen, ArrowLeft, Lightbulb, Target, Star, TrendingUp, Loader } from 'lucide-react'

function SimpleBarChart({ data }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-3 h-32 mt-2">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-xs text-gray-600 font-medium">{d.value}%</span>
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: `${(d.value / max) * 100}%` }}
            transition={{ delay: i * 0.1, duration: 0.8, ease: 'easeOut' }}
            className="w-full rounded-t-xl bg-gradient-to-t from-green-600 to-green-400 min-h-[4px]"
          />
          <span className="text-xs text-gray-500 text-center leading-tight">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

export default function QuizStudy() {
  const [searchParams] = useSearchParams()
  const question = searchParams.get('question') || ''
  const topic = searchParams.get('topic') || ''
  const category = searchParams.get('category') || ''

  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const hasFetched =useRef(false)

useEffect(() => {
  if (!hasFetched.current && (topic || category || question)) {
    hasFetched.current = true
    fetchStudyContent()
  }
}, [topic, category, question])

const fetchStudyContent = async () => {
  setLoading(true);
  setError('');
  const skillInput = topic || category || question || 'General Topic';

  try {
    // ✅ Use /api/quiz/study — specifically designed for quiz question study content
    // Returns: title, introduction, keyPoints, detailedExplanation, realWorldExample, chartData, funFact, relatedTopics, difficulty
    const res = await fetch(`${import.meta.env.VITE_API_URL}/api/quiz/study`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question || skillInput,
        topic: topic || skillInput,
        category: category || 'General'
      }),
    });

    const data = await res.json();

    // Handle rate limit
    if (res.status === 429 || data?.error?.toLowerCase?.().includes('rate limit')) {
      console.warn('Rate limit hit, using fallback data');
      setContent({
        title: skillInput,
        introduction: 'We are currently experiencing high demand for AI insights. Please try again in a few minutes.',
        keyPoints: [
          'Core concepts and fundamentals of this topic',
          'Industry standard practices and approaches',
          'Practical applications in real-world scenarios',
          'Common patterns and best practices',
          'Key things to remember for the quiz'
        ],
        detailedExplanation: 'Detailed AI-generated content is temporarily unavailable due to rate limits. Please try again in a few minutes.',
        realWorldExample: 'Full examples will load once the service is restored.',
        relatedTopics: [],
        difficulty: 'beginner',
        chartData: [
          { label: 'Concept Coverage', value: 70 },
          { label: 'Practical Use', value: 65 },
          { label: 'Industry Demand', value: 80 }
        ],
        funFact: 'Great learning happens even when the AI takes a short break!'
      });
      setLoading(false);
      return;
    }

    // Handle other server errors
    if (!res.ok) {
      throw new Error(data.error || 'Failed to load study content');
    }

    // ✅ Map response directly — /api/quiz/study returns the exact fields we need
    setContent({
      title: data.title || skillInput,
      introduction: data.introduction || 'No introduction available.',
      keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : ['No key points available.'],
      detailedExplanation: data.detailedExplanation || 'No detailed explanation available.',
      realWorldExample: data.realWorldExample || 'No real-world example available.',
      relatedTopics: Array.isArray(data.relatedTopics) ? data.relatedTopics : [],
      difficulty: (data.difficulty || 'beginner').toLowerCase(),
      chartData: Array.isArray(data.chartData) && data.chartData.length > 0
        ? data.chartData
        : [
            { label: 'Concept Depth', value: 75 },
            { label: 'Application', value: 70 },
            { label: 'Exam Weight', value: 65 }
          ],
      funFact: data.funFact || 'Keep exploring to master this skill!'
    });

  } catch (err) {
    console.error('Fetch Error:', err);
    setError('Something went wrong. Please check your connection or try again later.');
  } finally {
    setLoading(false);
  }
};


  const difficultyColors = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-amber-100 text-amber-700',
    advanced: 'bg-red-100 text-red-700',
  }
  console.log("FINAL CONTENT:", content)

 return (
    <div className="min-h-screen font-quiz" style={{ background: 'linear-gradient(180deg, #dcfce7 0%, #f0fdf4 60%, #fff 100%)' }}>
      {/* Header */}
      <div className="bg-green-800 text-white px-6 py-4 sticky top-0 z-10 shadow-lg">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-600 rounded-xl flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="font-600 text-sm">Study This Topic</p>
              <p className="text-green-300 text-xs">{category || 'Learning'}</p>
            </div>
          </div>
          <button onClick={() => window.history.back()}
            className="flex items-center gap-2 bg-green-700 hover:bg-green-600 px-4 py-2 rounded-xl text-sm font-500 transition-colors border border-green-600">
            <ArrowLeft className="w-4 h-4" /> Back to Quiz
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Question context - Always show this */}
        <motion.div className="bg-amber-50 border-2 border-amber-200 rounded-3xl p-5 mb-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-start gap-3">
            <Target className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-600 text-amber-600 uppercase tracking-wider mb-1">Quiz Question</p>
              <p className="text-gray-800 font-500 leading-relaxed">{question || "Studying Topic"}</p>
              {topic && <p className="text-amber-700 text-xs mt-2 font-500">📍 Topic: {topic}</p>}
            </div>
          </div>
        </motion.div>

        {/* State Handling */}
        {loading && !content ? (
          <motion.div className="text-center py-20">
            <div className="text-6xl mb-4 animate-bounce">🌿</div>
            <div className="flex justify-center mb-4">
              <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="font-quiz text-xl text-green-800 font-600">Growing knowledge tree...</p>
          </motion.div>
        ) : error  && !content ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">😞</div>
            <p className="text-red-600 font-500">{error}</p>
          </div>
        ) : content?(
          <motion.div 
            key={content.title} // This forces the UI to refresh when data arrives
            className="space-y-6" 
            initial="hidden" 
            animate="visible"
            variants={{ 
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: 0.1 } } 
            }}
          >
            {/* Title Card */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              className="bg-white rounded-3xl p-6 border-2 border-green-200 shadow-lg">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h1 className="font-quiz font-700 text-2xl text-green-900">{content.title}</h1>
                <span className={`text-xs font-600 px-3 py-1.5 rounded-full capitalize ${difficultyColors[content.difficulty] || 'bg-gray-100'}`}>
                  {content.difficulty}
                </span>
              </div>
              <p className="text-gray-600 leading-relaxed">{content.introduction}</p>
            </motion.div>

            {/* Key Points */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              className="bg-green-50 rounded-3xl p-6 border-2 border-green-200 shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <Star className="w-5 h-5 text-green-600" />
                <h2 className="font-quiz font-600 text-green-900 text-lg">Key Points</h2>
              </div>
              <ul className="space-y-3">
                {content.keyPoints?.map((point, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="w-7 h-7 bg-green-500 text-white rounded-full flex items-center justify-center text-xs font-700 flex-shrink-0 mt-0.5">{i + 1}</span>
                    <p className="text-gray-700">{point}</p>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Detailed Explanation */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              className="bg-white rounded-3xl p-6 border-2 border-green-200 shadow-lg">
              <h2 className="font-quiz font-600 text-gray-900 text-lg mb-4">Detailed Explanation</h2>
              <div className="text-gray-600 whitespace-pre-line">{content.detailedExplanation}</div>
            </motion.div>

            {/* Chart */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              className="bg-white rounded-3xl p-6 border-2 border-green-200 shadow-lg">
              <h2 className="font-quiz font-600 text-gray-900 text-lg mb-2">Visual Overview</h2>
              <SimpleBarChart data={content.chartData} />
            </motion.div>

            {/* Final Button */}
            <div className="text-center pb-8">
              <button onClick={() => window.history.back()}
                className="bg-green-600 text-white px-8 py-4 rounded-2xl font-600 hover:bg-green-700 transition-all shadow-lg">
                Back to Quiz
              </button>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
