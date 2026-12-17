# TalentOrbit AI

**Tagline:** *Where Talent Meets Opportunity.*

TalentOrbit AI is a unified, full-stack AI-powered talent ecosystem built with **React + TypeScript + Tailwind CSS + Framer Motion + Recharts**, **FastAPI + SQLAlchemy + PostgreSQL**, **Scikit-learn TF-IDF Semantic Matching**, and **Geniffy Persistent Memory SDK (`geniffy`)**.

---

## Five Core Modules

1. **AI Resume Builder** — ATS-friendly resume creation with live preview, 3 templates, AI enhancement, PDF upload parsing (`pypdf`), and PDF export (`reportlab`).
2. **AI Job & Internship Finder** — Resume/profile-driven query generation, live public API discovery (Remotive + optional JSearch) alongside clearly labeled demo listings across LinkedIn, Internshala, Naukri, Indeed, and Wellfound, plus direct portal links, saving, and application tracking.
3. **AI Freelancer–Client Matching** — Two-sided marketplace ranking freelancers and client briefs by technical stack, portfolio relevance, availability, and budget compatibility with explainable breakdowns.
4. **AI Talent Finder (Employers & Startups)** — Consent-first candidate search (`is_discoverable=True` enforced at query and pipeline level) with multi-factor compatibility scoring and recruitment pipeline management.
5. **Smart Skill Gap Analyzer** — Compares user skills against target roles and job descriptions, surfaces missing skills, generates prioritized learning roadmaps, and updates Geniffy memory as skills are completed.

---

## Geniffy Integration (`backend/app/memory.py`)

Geniffy runs strictly server-side using the official `geniffy` Python SDK (`GENIFFY_API_KEY` read from `.env`):
- **`space_for(user_id)`** — Isolates each user in `client.space(f"talentorbit_user_{user_id}")`.
- **`remember(db, user_id, information, topic)`** — Calls `mem.memories.add(...)` and records an auditable `MemoryActivityLog` entry (`synced`, `unconfigured`, or `failed`). Never fakes success on failure or missing key.
- **`recall(db, user_id, topic, mode)`** — Uses `mem.context_full()`, `mem.briefing_full()`, `mem.ask()`, and `mem.search_full()`.
- **`correct_memory(...)`** — Uses `mem.memories.correct()` or records superseding corrections when roles or skill gaps change.
- **`forget(...)`** — Deletes individual memories (`mem.memories.delete`) or erases the full user space (`client.forget_space`).

---

## Local Setup & Running

### 1. Environment Variables
```bash
cp .env.example .env
```
Set `GENIFFY_API_KEY` in `.env` (get a key from [geniffy.com](https://geniffy.com)). Optionally configure `OPENAI_API_KEY` or `GEMINI_API_KEY` (otherwise the backend uses its transparent NLP rule engine fallback).

### 2. Run with Docker Compose (PostgreSQL + Backend + Frontend)
```bash
docker compose up --build
```

### 3. Run Locally (Development)
**Backend (FastAPI):**
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
*Note: Uses PostgreSQL via `DATABASE_URL` when available; in local dev (`ALLOW_SQLITE_FALLBACK=true`), automatically falls back to SQLite if local PostgreSQL is not running.*

**Frontend (Vite + React + TypeScript):**
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

---

## Judge Quick-Access Demo Accounts

All seeded demo accounts use password `TalentOrbitDemo123!`:

| Scenario | Role | Email |
| :--- | :--- | :--- |
| **Demo A** | Student | `aarav.student@talentorbit.demo` |
| **Demo B** | Freelancer | `kavya.freelance@talentorbit.demo` |
| **Demo B** | Client | `sara.client@talentorbit.demo` |
| **Demo C** | Employer | `vikram.employer@talentorbit.demo` |

---

## Backend Tests

```bash
cd backend
pytest
```
