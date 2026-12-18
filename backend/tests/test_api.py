import os
import sys
from pathlib import Path

# Ensure isolated test SQLite DB so tests never mutate dev DB
os.environ["DATABASE_URL"] = "sqlite:///./test_talentorbit.db"
os.environ["ALLOW_SQLITE_FALLBACK"] = "true"
os.environ["GENIFFY_API_KEY"] = ""

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.matching.engine import (  # noqa: E402
    compute_candidate_job_match,
    compute_employer_candidate_match,
    compute_freelancer_project_match,
)


def test_health_and_seeded_demo_login():
    with TestClient(app) as client:
        health = client.get("/api/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        login = client.post(
            "/api/auth/login",
            json={"email": "aarav.student@talentorbit.demo", "password": "TalentOrbitDemo123!"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        me = client.get("/api/auth/me", headers=headers)
        assert me.status_code == 200
        assert me.json()["user"]["role"] == "student"


def test_matching_engine_explainable_scores():
    cand = {
        "technical_skills": ["Python", "SQL", "Pandas", "FastAPI"],
        "experience_years": 1.0,
        "degree": "B.Tech Computer Science",
        "location": "Bengaluru",
        "work_mode_preference": "Hybrid",
        "headline": "Python & Backend Engineer",
    }
    job = {
        "title": "Python Developer Intern",
        "company": "TestOrg",
        "description": "Build FastAPI REST APIs with Python and SQL.",
        "required_skills": ["Python", "FastAPI", "SQL", "Git"],
        "experience_required": "0-1 years",
        "min_experience_years": 0.0,
        "location": "Bengaluru",
        "work_mode": "Hybrid",
    }
    res = compute_candidate_job_match(cand, job)
    assert 50 <= res["match_score"] <= 99
    assert "Python" in res["matched_skills"]
    assert "Git" in res["missing_skills"]
    assert len(res["explanation"]) >= 3


def test_resume_create_pdf_and_skill_gap_and_geniffy_honesty():
    with TestClient(app) as client:
        reg = client.post(
            "/api/auth/register",
            json={
                "full_name": "Test Student",
                "email": "test.student.e2e@example.com",
                "password": "Password123!",
                "role": "student",
            },
        )
        assert reg.status_code in (200, 201)
        token = reg.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Create resume and export PDF
        res = client.post(
            "/api/resumes",
            headers=headers,
            json={
                "title": "E2E Resume",
                "template_id": "executive_navy",
                "full_name": "Test Student",
                "email": "test.student.e2e@example.com",
                "career_objective": "Building ML and Python systems with measurable accuracy improvements.",
                "technical_skills": ["Python", "SQL", "Pandas"],
                "projects": [{"title": "ML Pipeline", "description": "Built model"}],
                "education": [{"degree": "B.Tech CS", "institution": "NIT", "graduation_year": "2027"}],
            },
        )
        assert res.status_code == 201
        resume_id = res.json()["resume"]["id"]
        # Geniffy unconfigured -> must honestly report saved=False, status='unconfigured'
        assert res.json()["geniffy_sync"]["saved"] is False
        assert res.json()["geniffy_sync"]["status"] == "unconfigured"

        pdf = client.get(f"/api/resumes/{resume_id}/pdf", headers=headers)
        assert pdf.status_code == 200
        assert pdf.headers["content-type"] == "application/pdf"
        assert pdf.content.startswith(b"%PDF")

        # Skill gap analysis & progress update
        gap = client.post(
            "/api/skill-gap/analyze",
            headers=headers,
            json={"target_role": "Machine Learning Intern", "current_skills": ["Python", "SQL", "Pandas"]},
        )
        assert gap.status_code == 200
        gap_data = gap.json()["analysis"]
        assert "Scikit-learn" in gap_data["missing_skills"]

        upd = client.patch(
            f"/api/skill-gap/{gap_data['id']}/progress",
            headers=headers,
            json={"skill": "Scikit-learn", "completed": True},
        )
        assert upd.status_code == 200
        assert upd.json()["analysis"]["readiness_score"] > gap_data["readiness_score"]


def test_employer_privacy_discoverability_enforcement():
    with TestClient(app) as client:
        # Register a private (non-discoverable) candidate
        client.post(
            "/api/auth/register",
            json={
                "full_name": "Hidden Candidate",
                "email": "hidden.cand@example.com",
                "password": "Password123!",
                "role": "job_seeker",
            },
        )

        # Login as demo employer
        emp_login = client.post(
            "/api/auth/login",
            json={"email": "vikram.employer@talentorbit.demo", "password": "TalentOrbitDemo123!"},
        )
        emp_headers = {"Authorization": f"Bearer {emp_login.json()['access_token']}"}
        reqs = client.get("/api/employer/requirements", headers=emp_headers).json()["requirements"]
        assert len(reqs) >= 1
        search = client.get(f"/api/employer/requirements/{reqs[0]['id']}/search-candidates", headers=emp_headers)
        assert search.status_code == 200
        names = [c["full_name"] for c in search.json()["candidates"]]
        assert "Hidden Candidate" not in names
        assert "Meera Krishnan" in names


def test_freelancer_client_matching():
    fl = {
        "technical_skills": ["React", "TypeScript", "Python", "FastAPI"],
        "experience_years": 3.0,
        "hourly_rate": 45.0,
        "availability": "Available",
        "preferred_categories": ["Full-Stack & AI"],
        "portfolio_projects": [{"title": "AI App", "description": "FastAPI React", "tech_stack": ["React", "FastAPI"]}],
    }
    proj = {
        "title": "React + FastAPI MVP",
        "description": "Need React TypeScript FastAPI engineer",
        "category": "Full-Stack & AI",
        "required_skills": ["React", "TypeScript", "FastAPI"],
        "budget_min": 35.0,
        "budget_max": 55.0,
        "budget_type": "hourly",
        "experience_level": "Intermediate",
    }
    match = compute_freelancer_project_match(fl, proj)
    assert match["match_score"] >= 70.0
    assert len(match["matched_skills"]) == 3

    emp_match = compute_employer_candidate_match(
        {"technical_skills": ["Python", "FastAPI"], "experience_years": 2.0, "degree": "B.Tech CS"},
        {"title": "Backend Eng", "description": "Python FastAPI", "required_skills": ["Python", "FastAPI"], "min_experience_years": 1.0},
    )
    assert emp_match["match_score"] >= 65.0


def test_geniffy_roundtrip_wait_briefing_forget_and_request_id_logging(monkeypatch):
    from types import SimpleNamespace
    from geniffy import GeniffyError
    from app import memory as mem_mod
    from app.database import SessionLocal

    # 1. Verify X-Request-ID error handling & honest failure logging
    class FailingMemories:
        def add(self, *args, **kwargs):
            raise GeniffyError("Unauthorized key", status=401, code="unauthorized", request_id="req_test_999")

    class FakeClient:
        def __init__(self):
            self.erased = []

        def space(self, space_id):
            return SimpleNamespace(memories=FailingMemories(), space_id=space_id)

        def forget_space(self, space_id):
            self.erased.append(space_id)
            return {"deleted": True}

    db = SessionLocal()
    try:
        monkeypatch.setattr(mem_mod, "is_geniffy_configured", lambda: True)
        monkeypatch.setattr(mem_mod, "_get_client", lambda: FakeClient())
        fail_res = mem_mod.remember(db, 999, "Prefers Python internships", topic="test_err")
        assert fail_res["saved"] is False
        assert fail_res["status"] == "failed"
        assert fail_res["request_id"] == "req_test_999"
        assert "X-Request-ID=req_test_999" in fail_res["error"]

        # 2. Verify full save -> sources.wait -> briefing -> forget_space round trip
        stored = []
        waited = []

        class WorkingMemories:
            def add(self, *args, **kwargs):
                stored.append((args, kwargs))
                return SimpleNamespace(id="src_123", status="reading")

        class WorkingSources:
            def wait(self, sid, timeout=12.0):
                waited.append(sid)
                return SimpleNamespace(id=sid, status="learned")

        class WorkingSpace:
            memories = WorkingMemories()
            sources = WorkingSources()

            def briefing_full(self, cue="", budget_chars=3000):
                return {"briefing": f"User prefers Python internships (cue={cue})", "memories": []}

        fake_client = FakeClient()
        fake_client.space = lambda sid: WorkingSpace()
        monkeypatch.setattr(mem_mod, "_get_client", lambda: fake_client)

        saved = mem_mod.remember(db, 999, "Prefers Python internships", topic="roundtrip", wait_for_learn=True, as_user_message=True)
        assert saved["saved"] is True
        assert saved["source_status"] == "learned"
        assert "src_123" in waited

        recalled = mem_mod.recall(db, 999, topic="internships", mode="briefing")
        assert recalled["retrieved"] is True
        assert "Python internships" in recalled["content"]

        forgotten = mem_mod.forget(db, 999, erase_all=True)
        assert forgotten["forgotten"] is True
        assert "talentorbit_user_999" in fake_client.erased
    finally:
        db.close()
