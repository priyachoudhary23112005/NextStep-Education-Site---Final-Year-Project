import { useState, useEffect, useCallback, useRef } from "react";
import { useUser , useAuth} from "@clerk/clerk-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search, ChevronRight, ChevronDown, BookOpen, Briefcase,
  Newspaper, Brain, Download, RefreshCw, Copy, Check,
  Lock, Zap, TrendingUp, ArrowUpRight, ArrowRight,
  Star, Clock, Code2, Layers, Target, BarChart2,
  Sparkles, Globe, AlertCircle, Menu, X
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar, Cell
} from "recharts";

const API = import.meta.env.VITE_API_URL;

const SKILL_CATEGORIES = [
  {
    id: "programming", label: "Programming", icon: "⚡", color: "#3b82f6",
    skills: ["Python", "JavaScript", "TypeScript", "React", "Node.js", "Java", "C++", "Rust", "Go", "SQL"]
  },
  {
    id: "ai", label: "AI & ML", icon: "🧠", color: "#8b5cf6",
    skills: ["Machine Learning", "Deep Learning", "NLP", "Computer Vision", "Prompt Engineering", "MLOps", "Data Science", "LLM Engineering"]
  },
  {
    id: "cloud", label: "Cloud & DevOps", icon: "☁️", color: "#06b6d4",
    skills: ["AWS", "Docker", "Kubernetes", "DevOps", "GraphQL", "REST APIs", "Microservices", "Terraform"]
  },
  {
    id: "design", label: "Design", icon: "🎨", color: "#ec4899",
    skills: ["UI/UX Design", "Figma", "Product Design", "Motion Design", "Brand Design", "Webflow"]
  },
  {
    id: "data", label: "Data & Analytics", icon: "📊", color: "#10b981",
    skills: ["Data Analytics", "Power BI", "Tableau", "Excel Advanced", "R Programming", "Data Engineering", "Spark"]
  },
  {
    id: "business", label: "Business", icon: "💼", color: "#f59e0b",
    skills: ["Project Management", "Product Management", "Agile", "Scrum", "Business Analysis", "Strategic Planning"]
  },
  {
    id: "finance", label: "Finance", icon: "💰", color: "#14b8a6",
    skills: ["Financial Analysis", "Accounting", "Investment Banking", "Stock Market", "Blockchain", "DeFi", "Valuation"]
  },
  {
    id: "marketing", label: "Marketing", icon: "📈", color: "#f97316",
    skills: ["Digital Marketing", "SEO", "Content Marketing", "Social Media", "Growth Hacking", "Email Marketing"]
  },
  {
    id: "security", label: "Cybersecurity", icon: "🔒", color: "#ef4444",
    skills: ["Ethical Hacking", "Network Security", "Penetration Testing", "CISSP", "SOC Analysis", "Cloud Security"]
  },
  {
    id: "management", label: "Management", icon: "🏆", color: "#a855f7",
    skills: ["Leadership", "Operations Management", "Supply Chain", "HR Management", "Change Management"]
  },
];

const TABS = [
  { id: "guide", label: "Study Guide", icon: BookOpen },
  { id: "jobs", label: "Job Market", icon: Briefcase },
  { id: "news", label: "News & Reports", icon: Newspaper },
  { id: "quiz", label: "Quiz Prep", icon: Brain },
];

const LOADING_STEPS = [
  { icon: "🔍", text: "Analyzing skill landscape..." },
  { icon: "📚", text: "Building study guide..." },
  { icon: "💼", text: "Fetching job market data..." },
  { icon: "📰", text: "Compiling industry trends..." },
  { icon: "🧠", text: "Crafting quiz questions..." },
  { icon: "✨", text: "Packaging everything..." },
];

function useCopy(text) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return [copied, copy];
}

function CopyBtn({ text, size = "sm" }) {
  const [copied, copy] = useCopy(text);
  return (
    <button onClick={copy}
      className={`inline-flex items-center gap-1.5 font-semibold transition-all duration-200 rounded-lg border ${
        size === "sm" ? "text-[11px] px-2.5 py-1.5" : "text-xs px-3 py-2"
      } ${copied
        ? "bg-green-50 border-green-200 text-green-700"
        : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
      }`}>
      {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}

function DiffBadge({ d }) {
  const styles = {
    Easy: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Hard: "bg-red-50 text-red-700 border-red-200",
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${styles[d] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
      {d}
    </span>
  );
}

function ImpactBadge({ i }) {
  const styles = {
    High: "bg-red-50 text-red-700 border-red-200",
    Medium: "bg-amber-50 text-amber-700 border-amber-200",
    Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  };
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${styles[i] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
      {i} Impact
    </span>
  );
}

function Section({ title, icon: Icon, children, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-4"
    >
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
        <div className="flex items-center gap-2.5">
          {Icon && <div className="w-7 h-7 bg-primary-50 rounded-lg flex items-center justify-center"><Icon className="w-4 h-4 text-primary-600" /></div>}
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">{title}</span>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </motion.div>
  );
}

function ExpandableTopic({ topic, index }) {
  const [open, setOpen] = useState(index === 0);
  return (
    <div className={`rounded-xl border transition-all duration-200 mb-3 overflow-hidden ${open ? "border-primary-200 shadow-sm" : "border-gray-100 hover:border-gray-200"}`}>
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-left bg-white hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-6 h-6 rounded-lg bg-primary-100 text-primary-700 text-xs font-bold flex items-center justify-center flex-shrink-0">{index + 1}</span>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 text-sm">{topic.title}</p>
            <p className="text-xs text-gray-400 mt-0.5 truncate">{topic.summary}</p>
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 text-gray-400 flex-shrink-0 ml-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="px-4 pb-4 pt-1 border-t border-gray-50">
              <p className="text-sm text-gray-600 leading-relaxed mb-3">{topic.details}</p>
              <div className="flex items-start gap-2 bg-primary-50 rounded-xl p-3 mb-3">
                <Zap className="w-4 h-4 text-primary-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-primary-700 mb-0.5">Why This Matters</p>
                  <p className="text-xs text-primary-600">{topic.importance}</p>
                </div>
              </div>
              <div className="flex justify-end">
                <CopyBtn text={`${topic.title}\n\n${topic.details}\n\nWhy it matters: ${topic.importance}`} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function QACard({ qa, index }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden mb-3 shadow-sm">
      <div className="p-4">
        <div className="flex gap-3 items-start mb-3">
          <span className="w-6 h-6 bg-primary-600 text-white rounded-lg text-xs font-bold flex items-center justify-center flex-shrink-0">Q{index + 1}</span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-900 leading-relaxed mb-2">{qa.question}</p>
            <div className="flex gap-2 flex-wrap">
              <DiffBadge d={qa.difficulty} />
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-gray-500">{qa.type}</span>
            </div>
          </div>
        </div>
        <button onClick={() => setRevealed(!revealed)}
          className="text-xs font-bold text-primary-600 bg-primary-50 hover:bg-primary-100 px-3 py-1.5 rounded-lg transition-colors border border-primary-100">
          {revealed ? "Hide Answer" : "👁 Reveal Answer"}
        </button>
      </div>
      <AnimatePresence>
        {revealed && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
            transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-4 pb-4 border-t border-gray-50">
              <div className="bg-emerald-50 rounded-xl p-3 mt-3">
                <p className="text-[10px] font-bold text-emerald-700 mb-2">✅ ANSWER</p>
                <p className="text-sm text-gray-700 leading-relaxed">{qa.answer}</p>
              </div>
              <div className="flex justify-end mt-2">
                <CopyBtn text={`Q: ${qa.question}\n\nA: ${qa.answer}`} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function LoadingState({ skill, step }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-8">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-200">
          <Sparkles className="w-8 h-8 text-white animate-pulse" />
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
          <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
        </div>
      </div>
      <div className="text-center">
        <h3 className="font-bold text-xl text-gray-900 mb-1">Generating: {skill}</h3>
        <p className="text-sm text-primary-600 font-semibold">{LOADING_STEPS[step]?.icon} {LOADING_STEPS[step]?.text}</p>
        <p className="text-xs text-gray-400 mt-2">Powered by Groq LLaMA 3.3 70B · 15–25 seconds</p>
      </div>
      <div className="w-full max-w-xs">
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"
            animate={{ width: [`${(step / LOADING_STEPS.length) * 100}%`, `${((step + 1) / LOADING_STEPS.length) * 100}%`] }}
            transition={{ duration: 2.5, ease: "linear" }}
          />
        </div>
        <div className="flex justify-between mt-2">
          {LOADING_STEPS.map((s, i) => (
            <span key={i} className={`text-base transition-all duration-300 ${i <= step ? "opacity-100 scale-110" : "opacity-20"}`}>{s.icon}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function WelcomeScreen({ onSelectSkill }) {
  const popular = ["Python", "React", "Machine Learning", "Data Science", "AWS", "UI/UX Design", "Digital Marketing", "Financial Analysis", "Ethical Hacking", "SQL", "Product Management", "TypeScript"];
  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-6 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-2xl">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-primary-200">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Study Intelligence Hub</h2>
        <p className="text-gray-500 text-base leading-relaxed mb-8">
          Select any skill from the sidebar or search below. Our AI generates a complete deep-dive package — study guide, job market data, industry news, and quiz prep — in 15–20 seconds.
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {popular.map(s => (
            <motion.button key={s} onClick={() => onSelectSkill(s)} whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
              className="px-4 py-2 bg-white border border-gray-200 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50 rounded-xl text-sm font-semibold text-gray-600 transition-all duration-200 shadow-sm">
              {s}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function StudyNews() {
  const { isSignedIn } = useUser();
  const { getToken } = useAuth();
  const [search, setSearch] = useState("");
  const [activeSkill, setActiveSkill] = useState(null);
  const [activeTab, setActiveTab] = useState("guide");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedCat, setExpandedCat] = useState("programming");
  const mainRef = useRef(null);

const loadSkill = useCallback(async (skillName, forceRefresh = false) => {
  if(loading) return;
  if (!isSignedIn) return;
  setLoading(true);
  setError("");
  if (!forceRefresh) {
  setData(null);
}
  setActiveSkill(skillName);
  setActiveTab("guide");
  setLoadingStep(0);
  if (mainRef.current) mainRef.current.scrollTo({ top: 0, behavior: "smooth" });

  let step = 0;
  const stepInterval = setInterval(() => {
    step = Math.min(step + 1, LOADING_STEPS.length - 1);
    setLoadingStep(step);
  }, 3000);

  try {
    // ✅ Use getToken() from useAuth hook instead of window.Clerk
    const token = await getToken();
    const endpoint = forceRefresh ? "/api/study/refresh" : "/api/study/generate";
    const res = await fetch(`${API}${endpoint}`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ skill: skillName }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed");
    setData(json);
  } catch (e) {
    setError(e.message || "Failed to generate. Please try again.");
  }
  clearInterval(stepInterval);
  setLoading(false);
}, [isSignedIn, getToken]);

  const exportCurrentTab = () => {
    if (!data) return;
    let content = `${data.skillName} — ${activeTab.toUpperCase()}\n${"=".repeat(50)}\n\n`;
    const sg = data?.studyGuide ||{};
    const jm = data?.jobMarket ||{};
    const nb = data?.newsBlog ||{};
    const qp = data?.quizPrep ||{};
    if (activeTab === "guide" && sg) {
      content += `OVERVIEW\n${sg.overview}\n\nHISTORY\n${sg.history}\n\nWHAT YOU LEARN\n${(sg.whatYouLearn || []).map((w, i) => `${i + 1}. ${w}`).join("\n")}\n\nCORE TOPICS\n${(sg.coreTopics || []).map(t => `• ${t.title}\n  ${t.details}\n  Why: ${t.importance}`).join("\n\n")}`;
    } else if (activeTab === "jobs" && jm) {
      content += `MARKET OVERVIEW\n${jm.summary}\n\nSTATS\n${(jm.stats || []).map(s => `• ${s.label}: ${s.value}`).join("\n")}\n\nHIRING TRENDS\n${jm.hiringTrends}`;
    } else if (activeTab === "news" && nb) {
      content += `INDUSTRY INSIGHT\n${nb.industryInsight?.headline}\n\n${nb.industryInsight?.body}\n\nLATEST TRENDS\n${(nb.latestTrends || []).map(t => `• ${t.trend}: ${t.description}`).join("\n")}`;
    } else if (activeTab === "quiz" && qp) {
      content += `STUDY SUMMARY\n${qp.summary}\n\nPRACTICE Q&A\n${(qp.practiceQA || []).map((qa, i) => `Q${i + 1}: ${qa.question}\nA: ${qa.answer}`).join("\n\n")}`;
    }
    const blob = new Blob([content], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${data.skillName}_${activeTab}.txt`;
    a.click();
  };

  const filteredCats = SKILL_CATEGORIES.map(cat => ({
    ...cat,
    skills: cat.skills.filter(s => s.toLowerCase().includes(search.toLowerCase())),
  })).filter(cat => cat.skills.length > 0);

  const sg = data?.studyGuide;
  const jm = data?.jobMarket;
  const nb = data?.newsBlog;
  const qp = data?.quizPrep;

  const activeCatColor = SKILL_CATEGORIES.find(c =>
    c.skills.includes(activeSkill)
  )?.color || "#2563eb";

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-50 overflow-hidden">

      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }} animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.25, ease: "easeInOut" }}
            className="flex-shrink-0 bg-[#0c1628] border-r border-blue-900/40 flex flex-col overflow-hidden z-20"
            style={{ minWidth: sidebarOpen ? 260 : 0 }}>
            <div className="p-3 border-b border-blue-900/40">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-400/60" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search skills..."
                  className="w-full pl-8 pr-3 py-2 bg-blue-950/60 border border-blue-800/50 rounded-lg text-sm text-blue-100 placeholder-blue-400/40 focus:outline-none focus:border-blue-500 transition-colors" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-blue-900/50">
              {filteredCats.map(cat => (
                <div key={cat.id}>
                  <button onClick={() => setExpandedCat(expandedCat === cat.id ? null : cat.id)}
                    className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-blue-900/30 transition-colors group">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{cat.icon}</span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300/60 group-hover:text-blue-200">{cat.label}</span>
                    </div>
                    <ChevronRight className={`w-3 h-3 text-blue-600/50 transition-transform duration-200 ${expandedCat === cat.id || search ? "rotate-90" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {(expandedCat === cat.id || search) && (
                      <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }}
                        transition={{ duration: 0.2 }} className="overflow-hidden">
                        {cat.skills.map(skill => (
                          <button key={skill} onClick={() => loadSkill(skill)}
                            className={`w-full text-left px-6 py-1.5 text-sm transition-all duration-150 flex items-center gap-2 group/skill ${
                              activeSkill === skill
                                ? "text-white font-semibold"
                                : "text-blue-300/50 hover:text-blue-200"
                            }`}
                            style={activeSkill === skill ? { background: `${cat.color}25`, borderRight: `3px solid ${cat.color}` } : {}}>
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${activeSkill === skill ? "bg-white" : "bg-blue-800 group-hover/skill:bg-blue-600"}`} />
                            {skill}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        <div className="flex-shrink-0 h-12 bg-white border-b border-gray-100 flex items-center justify-between px-4 gap-3 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(o => !o)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary-600" />
              <span className="font-bold text-sm text-gray-900">Study Intelligence</span>
            </div>
            {activeSkill && (
              <div className="flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full text-white"
                  style={{ background: activeCatColor }}>
                  {activeSkill}
                </span>
                {data?.fromCache && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">⚡ Cached</span>
                )}
              </div>
            )}
          </div>
          {data && (
            <div className="flex items-center gap-2">
              <button onClick={exportCurrentTab}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-600 transition-colors">
                <Download className="w-3.5 h-3.5" /> Export
              </button>
              <button onClick={() => loadSkill(activeSkill, true)}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-gray-600 transition-colors">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh
              </button>
            </div>
          )}
        </div>

        <div ref={mainRef} className="flex-1 overflow-y-auto">
          {!isSignedIn ? (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-5 px-8 text-center">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center">
                <Lock className="w-6 h-6 text-gray-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Sign In Required</h2>
                <p className="text-gray-500 text-sm max-w-sm">Access AI-generated study guides, job market data, and quiz prep for any skill.</p>
              </div>
              <Link to="/" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition-colors">
                Sign In to Continue →
              </Link>
            </div>
          ) : !activeSkill ? (
            <WelcomeScreen onSelectSkill={loadSkill} />
          ) : loading ? (
            <LoadingState skill={activeSkill} step={loadingStep} />
          ) : error ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-8 text-center">
              <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-1">Generation Failed</h3>
                <p className="text-sm text-gray-500">{error}</p>
              </div>
              <button onClick={() => loadSkill(activeSkill)}
                className="bg-primary-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors">
                Try Again
              </button>
            </div>
          ) : data ? (
            <div>
              <div className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)` }}>
                <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #6366f1 0%, transparent 60%), radial-gradient(circle at 80% 50%, #3b82f6 0%, transparent 60%)" }} />
                <div className="relative px-6 pt-8 pb-0">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="text-xs font-bold px-3 py-1 rounded-full text-white" style={{ background: activeCatColor }}>{data.category}</span>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/10 text-white/70 border border-white/10">{data.difficulty}</span>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 leading-tight">{data.skillName}</h1>
                  <p className="text-sm text-blue-200 mb-6 max-w-2xl">{data.tagline}</p>
                  <div className="flex overflow-x-auto border-t border-white/10">
                    {TABS.map(tab => {
                      const Icon = tab.icon;
                      return (
                        <button key={tab.id} onClick={() => { setActiveTab(tab.id); mainRef.current?.scrollTo({ top: 0 }); }}
                          className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                            activeTab === tab.id
                              ? "border-blue-400 text-white"
                              : "border-transparent text-white/50 hover:text-white/80"
                          }`}>
                          <Icon className="w-4 h-4" /> {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-5 pb-16 max-w-5xl mx-auto">

                {activeTab === "guide" && sg && (
                  <motion.div initial="hidden" animate="visible" variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
                  }}>

                    <Section title="Overview" icon={Layers} action={<CopyBtn text={sg.overview} />}>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{sg.overview}</p>
                    </Section>

                    <Section title="Complete History" icon={Clock} action={<CopyBtn text={sg.history} />}>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{sg.history}</p>
                    </Section>

                    <Section title="What You Will Learn" icon={Target}
                      action={<CopyBtn text={(sg.whatYouLearn || []).map((w, i) => `${i + 1}. ${w}`).join("\n")} />}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(sg.whatYouLearn || []).map((item, i) => (
                          <div key={i} className="flex gap-2.5 items-start p-3 bg-gray-50 rounded-xl border border-gray-100">
                            <span className="w-5 h-5 bg-primary-100 text-primary-700 rounded-md text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                            <span className="text-sm text-gray-700 leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Core Topics — Click to Expand" icon={BookOpen}>
                      {sg.coreTopics?.length > 0 ? (
                        sg.coreTopics.map((t, i) => <ExpandableTopic key={i} topic={t} index={i} />)
                      ) : (
                        <p className="text-sm text-gray-400">No topics available</p>
                      )}
                    </Section>


                    {sg.codeExample && sg.codeExample.language !== "N/A" && (
                      <Section title="Code Example" icon={Code2}>
                        <p className="font-semibold text-gray-800 mb-3 text-sm">{sg.codeExample.title}</p>
                        <div className="rounded-xl overflow-hidden border border-gray-200">
                          <div className="bg-gray-900 px-4 py-2.5 flex items-center justify-between">
                            <div className="flex gap-1.5">
                              {["#ff5f57", "#febc2e", "#28c840"].map((c, i) => <div key={i} style={{ background: c }} className="w-2.5 h-2.5 rounded-full" />)}
                            </div>
                            <span className="text-xs text-gray-400 font-mono">{sg.codeExample.language}</span>
                            <CopyBtn text={sg.codeExample.code} />
                          </div>
                          <div className="bg-gray-950 p-4 overflow-x-auto">
                            <pre className="text-xs text-gray-200 leading-relaxed font-mono whitespace-pre-wrap">{sg.codeExample.code}</pre>
                          </div>
                        </div>
                        <div className="mt-3 p-3.5 bg-amber-50 rounded-xl border border-amber-100">
                          <p className="text-xs font-bold text-amber-700 mb-1.5">📝 Explanation</p>
                          <p className="text-sm text-gray-700 leading-relaxed">{sg.codeExample.explanation}</p>
                        </div>
                      </Section>
                    )}

                    <Section title="Key Highlights" icon={Star}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(sg.keyHighlights || []).map((h, i) => (
                          <div key={i} className="flex gap-3 p-3.5 bg-primary-50 rounded-xl border border-primary-100">
                            <span className="text-xl flex-shrink-0">{h.emoji}</span>
                            <div>
                              <p className="font-semibold text-sm text-gray-900 mb-0.5">{h.point}</p>
                              <p className="text-xs text-gray-500 leading-relaxed">{h.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Real World Applications" icon={Globe}>
                      <div className="space-y-2">
                        {(sg.realWorldUses || []).map((u, i) => (
                          <div key={i} className="flex gap-3 p-3.5 bg-white rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                            <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: activeCatColor }} />
                            <div>
                              <p className="font-semibold text-sm text-primary-700 mb-0.5">{u.industry}</p>
                              <p className="text-sm text-gray-600 leading-relaxed">{u.useCase}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
                          <div className="w-6 h-6 bg-amber-50 rounded-lg flex items-center justify-center"><span className="text-xs">📋</span></div>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Prerequisites</span>
                        </div>
                        <div className="p-4 space-y-2">
                          {(sg.prerequisites || []).map((p, i) => (
                            <div key={i} className="flex gap-2 text-sm text-gray-600 py-1.5 border-b border-gray-50 last:border-0">
                              <span className="text-amber-500 flex-shrink-0">◆</span>{p}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
                          <div className="w-6 h-6 bg-primary-50 rounded-lg flex items-center justify-center"><ArrowRight className="w-3 h-3 text-primary-600" /></div>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Learn Next</span>
                        </div>
                        <div className="p-4 space-y-1">
                          {(sg.relatedSkills || []).map((r, i) => (
                            <button key={i} onClick={() => loadSkill(r)}
                              className="flex items-center gap-2 w-full text-left text-sm text-primary-600 font-semibold py-1.5 border-b border-gray-50 last:border-0 hover:text-primary-700 transition-colors group">
                              <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" /> {r}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <Section title="Upcoming Demand 2025–2030" icon={TrendingUp} action={<CopyBtn text={sg.upcomingDemand} />}>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{sg.upcomingDemand}</p>
                    </Section>
                  </motion.div>
                )}

                {activeTab === "jobs" && jm && (
                  <motion.div initial="hidden" animate="visible" variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
                  }}>

                    <Section title="Market Overview" icon={BarChart2} action={<CopyBtn text={jm.summary} />}>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{jm.summary || "Generating market overview..."}</p>
                    </Section>

                    {jm.jobDemand && (
                      <Section title="Job Growth & Demand" icon={TrendingUp} action={<CopyBtn text={jm.jobDemand} />}>
                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{jm.jobDemand}</p>
                      </Section>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                      {(jm.stats || []).map((s, i) => {
                        const tc = s.trend === "up" ? "text-emerald-600" : s.trend === "down" ? "text-red-500" : "text-amber-600";
                        const ti = s.trend === "up" ? "↑" : s.trend === "down" ? "↓" : "→";
                        return (
                          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                            className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                            <p className="text-xs text-gray-500 font-medium mb-2">{s.label}</p>
                            <p className="text-xl font-black text-gray-900 mb-1 leading-none">{s.value}</p>
                            <p className={`text-xs font-bold ${tc}`}>{ti} {s.detail}</p>
                          </motion.div>
                        );
                      })}
                    </div>

                    {(jm.salaryProgression || []).length > 0 && (
                      <Section title="Salary Progression" icon={TrendingUp}>
                        <ResponsiveContainer width="100%" height={220}>
                          <AreaChart data={jm.salaryProgression} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <defs>
                              <linearGradient id="indiaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                              </linearGradient>
                              <linearGradient id="usGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                            <XAxis dataKey="level" tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
                            <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e2e8f0", fontSize: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }} />
                            <Area type="monotone" dataKey="indiaINR" stroke="#6366f1" strokeWidth={2.5} fill="url(#indiaGrad)" name="India (INR)" />
                            <Area type="monotone" dataKey="usUSD" stroke="#10b981" strokeWidth={2.5} fill="url(#usGrad)" name="US (USD)" />
                          </AreaChart>
                        </ResponsiveContainer>
                        <div className="flex gap-5 justify-center mt-2">
                          <span className="flex items-center gap-1.5 text-xs font-bold text-primary-600"><span className="w-3 h-0.5 bg-primary-600 rounded" /> India (INR)</span>
                          <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600"><span className="w-3 h-0.5 bg-emerald-600 rounded" /> US (USD)</span>
                        </div>
                      </Section>
                    )}

                    <Section title="Top Hiring Companies" icon={Briefcase}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(jm.topCompanies || []).map((c, i) => (
                          <div key={i} className="p-3.5 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                            <p className="font-bold text-sm text-gray-900 mb-1">{c.name}</p>
                            <p className="text-xs text-gray-500 mb-2">{c.roles}</p>
                            <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full border border-primary-100">💰 {c.avgPackage}</span>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Career Paths" icon={Target}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(jm.careerPaths || []).map((cp, i) => (
                          <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gradient-to-br from-primary-50 to-blue-50 hover:shadow-sm transition-all">
                            <p className="font-bold text-sm text-gray-900 mb-1">{cp.path}</p>
                            <p className="text-xs text-gray-500 mb-3 leading-relaxed">{cp.description}</p>
                            <div className="flex gap-3">
                              <span className="text-xs font-bold text-primary-600">⏱ {cp.timeToReach}</span>
                              <span className="text-xs font-bold text-emerald-600">💰 {cp.avgSalary}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Upcoming Projects & Opportunities" icon={Zap}>
                      <div className="space-y-3">
                        {(jm.upcomingProjects || []).map((p, i) => (
                          <div key={i} className="p-4 bg-white rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <p className="font-semibold text-sm text-gray-900">{p.title}</p>
                              <span className="text-[10px] font-bold text-primary-600 bg-primary-50 px-2 py-1 rounded-full border border-primary-100 flex-shrink-0">{p.timeline}</span>
                            </div>
                            <p className="text-xs text-gray-500 mb-3 leading-relaxed">{p.description}</p>
                            <div className="flex gap-1.5 flex-wrap">
                              {(p.skillsNeeded || []).map((s, j) => (
                                <span key={j} className="text-[10px] font-semibold px-2 py-0.5 bg-primary-50 text-primary-600 rounded-full border border-primary-100">{s}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Hiring Trends" icon={TrendingUp} action={<CopyBtn text={jm.hiringTrends} />}>
                      <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{jm.hiringTrends}</p>
                    </Section>
                  </motion.div>
                )}

                {activeTab === "news" && nb && (
                  <motion.div initial="hidden" animate="visible" variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
                  }}>

                    <div className="relative overflow-hidden rounded-2xl mb-4" style={{ background: "linear-gradient(135deg,#0f172a,#1e1b4b)" }}>
                      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 30% 50%, #6366f1, transparent)" }} />
                      <div className="relative p-6">
                        <span className="text-[10px] font-bold text-blue-400 tracking-widest uppercase mb-2 block">🔥 Industry Insight</span>
                        <h3 className="text-xl font-bold text-white mb-3 leading-tight">{nb.industryInsight?.headline || "News & Reports"}</h3>
                        <p className="text-sm text-blue-200 leading-relaxed mb-4 whitespace-pre-line">{nb.industryInsight?.body || "Latest industry reports and news are being compiled for this skill..."}</p>
                        <CopyBtn text={`${nb.industryInsight?.headline}\n\n${nb.industryInsight?.body}`} />
                      </div>
                    </div>

                    {nb.expertQuote && (
                      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-4">
                        <span className="text-3xl text-amber-400 block mb-2">"</span>
                        <p className="text-base text-gray-700 italic leading-relaxed mb-3">{nb.expertQuote.quote}</p>
                        <p className="text-sm font-bold text-gray-900">— {nb.expertQuote.author}, <span className="font-normal text-gray-500">{nb.expertQuote.role}</span></p>
                      </div>
                    )}

                    <Section title="Latest Trends" icon={TrendingUp}>
                      <div className="space-y-3">
                        {(nb.latestTrends || []).map((t, i) => (
                          <div key={i} className="p-4 bg-white rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <p className="font-semibold text-sm text-gray-900">{t.trend}</p>
                              <div className="flex gap-1.5 flex-shrink-0">
                                <ImpactBadge i={t.impact} />
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-50 border border-gray-200 text-gray-500">{t.timeframe}</span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-500 leading-relaxed">{t.description}</p>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Blog Articles" icon={Newspaper}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(nb.blogArticles || []).map((a, i) => (
                          <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-white transition-all">
                            <span className="text-[10px] font-bold text-primary-600 uppercase tracking-wider">{a.category}</span>
                            <p className="font-bold text-sm text-gray-900 my-1.5 leading-snug">{a.title}</p>
                            <p className="text-xs text-gray-500 leading-relaxed mb-3">{a.excerpt}</p>
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-xs font-bold text-gray-700">{a.author}</p>
                                <p className="text-[10px] text-gray-400">{a.authorRole} · {a.readTime} · {a.date}</p>
                              </div>
                              <CopyBtn text={`${a.title}\n\n${a.excerpt}\n— ${a.author}`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Upcoming Events & Releases" icon={Clock}>
                      <div className="space-y-3">
                        {(nb.upcomingEvents || []).map((e, i) => (
                          <div key={i} className="flex gap-3 items-start p-3 rounded-xl hover:bg-gray-50 transition-colors">
                            <span className="text-xs font-bold px-2.5 py-1.5 rounded-xl text-white flex-shrink-0" style={{ background: activeCatColor }}>{e.date}</span>
                            <div>
                              <p className="font-semibold text-sm text-gray-900 mb-0.5">{e.event}</p>
                              <p className="text-xs text-gray-500">{e.significance}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>
                  </motion.div>
                )}

                {activeTab === "quiz" && qp && (
                  <motion.div initial="hidden" animate="visible" variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.05 } }
                  }}>

                    <div className="relative overflow-hidden rounded-2xl mb-4" style={{ background: "linear-gradient(135deg,#4f46e5,#7c3aed)" }}>
                      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, #a78bfa, transparent)" }} />
                      <div className="relative p-6">
                        <span className="text-[10px] font-bold text-indigo-200 tracking-widest uppercase mb-2 block">🎯 Exam Strategy</span>
                        <p className="text-sm text-white leading-relaxed">{qp.summary || "Comprehensive preparation guide and strategy for mastering this skill..."}</p>
                      </div>
                    </div>

                    {qp.studyPlan && (
                      <Section title="4-Week Study Plan" icon={Clock}>
                        <div className="space-y-3">
                          {Object.entries(qp.studyPlan).map(([week, plan], i) => (
                            <div key={week} className="flex gap-3 items-start p-3 border-b border-gray-50 last:border-0">
                              <span className="text-xs font-bold px-2.5 py-1.5 rounded-xl text-white flex-shrink-0" style={{ background: activeCatColor }}>Week {i + 1}</span>
                              <p className="text-sm text-gray-600 leading-relaxed">{plan}</p>
                            </div>
                          ))}
                        </div>
                      </Section>
                    )}

                    <Section title="Must-Know Concepts" icon={Brain}>
                      <div className="space-y-3">
                        {(qp.mustKnowConcepts || []).map((c, i) => (
                          <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-primary-200 transition-colors">
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <p className="font-bold text-sm text-gray-900">{c.concept}</p>
                              <DiffBadge d={c.difficulty} />
                            </div>
                            <p className="text-sm text-gray-600 leading-relaxed mb-2">{c.explanation}</p>
                            <p className="text-xs font-semibold text-primary-600">📊 {c.frequency}</p>
                          </div>
                        ))}
                      </div>
                    </Section>

                    <Section title="Practice Q&A — Click to Reveal" icon={Brain}>
                      {(qp.practiceQA || []).map((qa, i) => <QACard key={i} qa={qa} index={i} />)}
                    </Section>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
                          <div className="w-6 h-6 bg-emerald-50 rounded-lg flex items-center justify-center"><span className="text-xs">💡</span></div>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Exam Tips</span>
                        </div>
                        <div className="p-4 space-y-2">
                          {(qp.examTips || []).map((tip, i) => (
                            <div key={i} className="flex gap-2.5 text-sm text-gray-600 py-1.5 border-b border-gray-50 last:border-0">
                              <span className="text-emerald-500 font-bold flex-shrink-0">✓</span>{tip}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-5 py-3 border-b border-gray-50 flex items-center gap-2">
                          <div className="w-6 h-6 bg-red-50 rounded-lg flex items-center justify-center"><span className="text-xs">⚠️</span></div>
                          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Common Mistakes</span>
                        </div>
                        <div className="p-4 space-y-2">
                          {(qp.commonMistakes || []).map((m, i) => (
                            <div key={i} className="p-3 bg-red-50 rounded-xl border border-red-100 mb-2">
                              <p className="text-xs font-bold text-red-600 mb-1">✗ {m.mistake}</p>
                              <p className="text-xs text-gray-600">✓ {m.correction}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
