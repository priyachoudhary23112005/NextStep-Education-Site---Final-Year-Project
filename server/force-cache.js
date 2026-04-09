const mongoose = require('mongoose');
const dotenv = require('dotenv');
const StudyCache = require('./models/StudyCache');

dotenv.config();

const mockData = {
  skillName: "React",
  tagline: "The library for web and native user interfaces",
  category: "Programming",
  difficulty: "Intermediate",
  studyGuide: {
    overview: "React is a JavaScript library for building user interfaces...",
    history: "Created by Jordan Walke at Facebook in 2011...",
    whatYouLearn: ["JSX", "Components", "Hooks", "Virtual DOM"],
    coreTopics: [{ title: "Hooks", summary: "State and effects", details: "Use hooks to manage functional state...", importance: "Core of modern React" }],
    codeExample: { language: "jsx", title: "Counter Component", code: "function Counter() { ... }", explanation: "Simple state example" },
    keyHighlights: [{ emoji: "🚀", point: "High Performance", detail: "Virtual DOM makes it fast" }],
    realWorldUses: [{ industry: "FAANG", useCase: "Scalable UIs" }],
    prerequisites: ["JavaScript", "HTML/CSS"],
    relatedSkills: ["Next.js", "Redux"],
    upcomingDemand: "Consistent growth in 2025"
  },
  jobMarket: {
    summary: "React continues to lead the frontend framework market in 2025.",
    jobDemand: "High demand with 50,000+ open roles globally.",
    stats: [{ label: "Avg Salary", value: "₹15 Lakhs", trend: "up", detail: "+12% YoY" }],
    salaryProgression: [{ level: "Entry", indiaINR: 600000, usUSD: 70000 }],
    topCompanies: [{ name: "Meta", roles: "Frontend Engineer", avgPackage: "₹40L+" }],
    careerPaths: [{ path: "Senior Dev", description: "Lead fullstack teams", timeToReach: "5 years", avgSalary: "₹25L+" }],
    upcomingProjects: [{ title: "Server Actions", description: "Integrated with Next.js", timeline: "2025", skillsNeeded: ["Next.js"] }],
    hiringTrends: "Shifting towards fullstack SSR expertise."
  },
  newsBlog: {
    industryInsight: { headline: "React 19 Release", body: "New features including Compiler and direct metadata support." },
    expertQuote: { quote: "React is evolving into a full-stack primitive.", author: "Dan Abramov", role: "Library Core Team" },
    latestTrends: [{ trend: "Server Components", description: "Reducing client bundle size", impact: "High", timeframe: "Current" }],
    blogArticles: [{ title: "State of React", category: "Report", excerpt: "2025 developer survey results", author: "Vercel", authorRole: "Cloud Platform", readTime: "5 min", date: "2025" }],
    upcomingEvents: [{ date: "May 2025", event: "React Conf", significance: "Major announcements expected" }]
  },
  quizPrep: {
    summary: "Focus on Hooks, lifecycle (useEffect), and reconciliation.",
    studyPlan: { week1: "Foundations", week2: "Hooks Deep Dive", week3: "State Management", week4: "Performance" },
    mustKnowConcepts: [{ concept: "Virtual DOM", explanation: "Difference between real and virtual DOM", difficulty: "Medium", frequency: "High" }],
    practiceQA: [{ question: "What is a hook?", answer: "A way to use state in functional components", difficulty: "Easy", type: "Theoretical" }],
    examTips: ["Practice coding", "Know your hooks"],
    commonMistakes: [{ mistake: "Prop drilling", correction: "Use Context API" }]
  }
};

async function forcePerfectCache() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  await StudyCache.findOneAndUpdate(
    { skillKey: 'react' },
    { skillName: 'React', data: mockData, generatedAt: new Date() },
    { upsert: true, new: true }
  );

  console.log('✅ FORCED PERFECT CACHE FOR REACT');
  process.exit(0);
}

forcePerfectCache();
