from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, dashboard_api, employer, freelance, jobs, memory_api, profile, resumes, skill_gap
from app.config import get_settings
from app.database import Base, SessionLocal, engine, get_database_status
from app.memory import is_geniffy_configured
from app.services.seed_data import seed_demo_data

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="TalentOrbit AI API",
    description="Where Talent Meets Opportunity — Unified AI Career, Freelance, Recruitment & Geniffy Memory Backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(resumes.router)
app.include_router(jobs.router)
app.include_router(freelance.router)
app.include_router(employer.router)
app.include_router(skill_gap.router)
app.include_router(memory_api.router)
app.include_router(dashboard_api.router)


@app.get("/api/health")
def health_check():
    db_status = get_database_status()
    return {
        "status": "ok" if db_status.get("connected") else "degraded",
        "app": settings.APP_NAME,
        "database": db_status,
        "geniffy_configured": is_geniffy_configured(),
        "llm_configured": bool(
            (settings.OPENAI_API_KEY and not settings.OPENAI_API_KEY.startswith("your_"))
            or (settings.GEMINI_API_KEY and not settings.GEMINI_API_KEY.startswith("your_"))
        ),
    }
