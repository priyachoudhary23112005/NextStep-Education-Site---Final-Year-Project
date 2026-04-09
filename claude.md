# Step 12 Final - Study Intelligence Page

## New Files
- client/src/pages/StudyNews.jsx — Complete fresh rebuild
- server/models/StudyCache.js — MongoDB cache (7 day TTL)
- server/routes/chatRoutes.js — Groq AI + /study/generate endpoint
- server/index.js — Updated with all routes

## NPM Install Required
### server/
npm install groq-sdk

### client/ (already installed from Step 11)
npm install react-syntax-highlighter

### Add to server/.env
GROQ_API_KEY=your_key_from_console.groq.com

## How It Works
1. User opens Study News page (must be logged in)
2. Left sidebar: search + filter skills from courseData.js
3. Click any skill → POST /api/chat/study/generate
4. Backend checks MongoDB cache (skillKey) — if found returns instantly
5. If not cached → Groq llama-3.3-70b generates full JSON in one call
6. Cache saved to MongoDB (expires 7 days)
7. Frontend shows 4 tabs: Study Guide, Job Demand, News Blog, Quiz Prep
8. Download PDF button — all 3 pages combined using react-pdf

## Features
- Study Guide: Overview, History, What You Learn, Core Topics (expandable), Code Example (VS Code style), Key Highlights, Real World Uses, Prerequisites, Related Skills
- Job Demand: 4 stat cards, Area chart (salary), Bar chart (job openings), Horizontal bar (top companies), Career Paths, Upcoming Projects
- News & Blog: Industry Insight hero, Latest Trends with impact levels, Blog Articles grid, Upcoming Events
- Quiz Prep: Quick Facts, Must-Know Concepts with difficulty, Practice Q&A (click to reveal), Exam Tips, Common Mistakes
- PDF: 3-page document covering all tabs
- Mobile: sidebar slides in from left
- Cache: MongoDB TTL index (7 days auto-expiry)
