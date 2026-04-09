import os
import json
import re
import time
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Optional, Any
from groq import Groq
from dotenv import load_dotenv
from fastapi.middleware.cors import CORSMiddleware

# ✅ Load environment variables from server root
load_dotenv(dotenv_path="../server/.env")

app = FastAPI(title="NextStep AI Service V2 (Reliable)")

# ✅ High-Perf CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

# ── SHARED UTILS ─────────────────────────────────────────────────────────────

MODELS = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768"]

def clean_json_response(raw_content: str) -> str:
    """Sanitizes raw AI output to ensure valid JSON parsing."""
    # Remove all markdown code blocks (```json ... ```)
    content = re.sub(r'```json\s*', '', raw_content)
    content = re.sub(r'```\s*', '', content)
    # Strip leading/trailing whitespace
    return content.strip()

async def groq_fallback_call(prompt: str, json_mode: bool = True):
    """Tries primary model first, then rotates through fallbacks on Rate Limit (429)."""
    last_err = None
    for model in MODELS:
        try:
            print(f"🚀 [AI] Trying model: {model}...")
            completion = client.chat.completions.create(
                model=model,
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=6000 if "comprehensive" in prompt else 3000,
                response_format={"type": "json_object"} if json_mode else None
            )
            return completion.choices[0].message.content
        except Exception as e:
            last_err = e
            if "429" in str(e):
                print(f"⚠️  [Rate Limit] {model} is busy. Switching to fallback...")
                continue
            else:
                print(f"❌ [Error] {model} failed: {e}")
                continue
    
    raise HTTPException(status_code=500, detail=f"All AI models exhausted their limits: {last_err}")

# ── ENDPOINTS ───────────────────────────────────────────────────────────────

@app.post("/generate-study")
async def generate_study(request: Dict[str, str]):
    skill = request.get("skill")
    if not skill:
        raise HTTPException(status_code=400, detail="Skill required")
    
    print(f"🔄 [AI] ANALYZING: {skill}")
    
    prompt = f"""Generate a high-fidelity educational masterclass for '{skill}'.
    You must return a single JSON object matching this EXACT structure:
    - skillName, tagline, category, difficulty
    - studyGuide: {{ overview, history, whatYouLearn[], coreTopics: [{{ title, summary, details, importance }}] }}
    - jobMarket: {{ summary, jobDemand, stats: [{{ label, value, detail, trend }}], salaryProgression: [{{ level, indiaINR, usUSD }}], topCompanies: [{{ name, roles, avgPackage }}], careerPaths: [{{ path, description, timeToReach, avgSalary }}], upcomingProjects: [{{ title, description, timeline, skillsNeeded[] }}], hiringTrends }}
    - newsBlog: {{ industryInsight: {{ headline, body }}, latestTrends: [{{ trend, description, impact, timeframe }}], blogArticles: [{{ title, category, excerpt, author }}], upcomingEvents: [{{ date, event, significance }}] }}
    - quizPrep: {{ summary, studyPlan: {{ "Week 1": "...", ... }}, mustKnowConcepts: [{{ concept, explanation, difficulty, frequency }}], practiceQA: [{{ question, answer, difficulty, type }}], examTips[], commonMistakes: [{{ mistake, correction }}] }}

    Ensure all fields are detailed and factual. Return ONLY clean JSON.
    """

    raw_text = await groq_fallback_call(prompt)
    data = json.loads(clean_json_response(raw_text))

    # Self-Correction for common field name errors
    jm = data.get("jobMarket", {})
    if "salaryTrends" in jm:
        jm["salaryProgression"] = jm.pop("salaryTrends")
    
    # Ensure stats have 'detail' instead of 'change'
    for s in jm.get("stats", []):
        if "change" in s and "detail" not in s:
            s["detail"] = s.pop("change")

    return data

@app.post("/generate-quiz")
async def generate_quiz(request: Dict[str, Any]):
    category = request.get("category", "General")
    difficulty = request.get("difficulty", "medium")
    print(f"🧠 [AI] CREATING QUIZ: {category}")

    prompt = f"""Generate exactly 5 challenging multiple choice questions for a quiz about '{category}'.
    Difficulty level: {difficulty}.
    Return a JSON object with a 'questions' array.
    Each question MUST include:
    - id (number 1-5)
    - question (string)
    - options (array of 4 strings)
    - correctAnswer (the STRING matching one of the options)
    - explanation (detailed reason why it is correct)
    - difficulty (string)
    - topic (string)
    """

    raw_text = await groq_fallback_call(prompt)
    data = json.loads(clean_json_response(raw_text))
    
    # Normalize questions to ensure the frontend never crashes
    final_questions = []
    for i, q in enumerate(data.get("questions", [])):
        # Auto-correct key names and types
        opts = q.get("options", ["A", "B", "C", "D"])
        
        # If the AI sent an index instead of a string for correctAnswer
        ans = q.get("correctAnswer", q.get("answer", opts[0]))
        if isinstance(ans, int) and ans < len(opts):
            ans = opts[ans]
            
        final_questions.append({
            "id": q.get("id", i + 1),
            "question": q.get("question", "Question placeholder"),
            "options": opts,
            "correctAnswer": str(ans),
            "explanation": q.get("explanation", "No explanation available."),
            "difficulty": q.get("difficulty", difficulty),
            "topic": q.get("topic", category)
        })

    return {"questions": final_questions}

@app.post("/quiz-study")
async def quiz_study_material(request: Dict[str, str]):
    question = request.get("question")
    topic = request.get("topic")
    print(f"📚 [AI] GENERATING STUDY FOR: {topic}")

    prompt = f"""Explain this question deeply: '{question}' for the topic '{topic}'.
    Return a detailed JSON with EXACTLY these keys:
    - title, introduction, keyPoints[], detailedExplanation, realWorldExample, chartData[ {{ "name": "...", "value": 0 }} ], funFact, relatedTopics[], difficulty.
    """

    raw_text = await groq_fallback_call(prompt)
    data = json.loads(clean_json_response(raw_text))
    return data

@app.post("/chat")
async def ai_chat(request: Dict[str, Any]):
    messages = request.get("messages", [])
    try:
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "system", "content": "You are NextStep AI assistant. Helpful, concise, educational."}, *messages],
            temperature=0.7,
            max_tokens=1000
        )
        return {"response": completion.choices[0].message.content}
    except Exception as e:
        # Chat is less critical, single fallback is fine
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
