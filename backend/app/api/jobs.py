from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.memory import recall, remember
from app.models import Application, JobListing, Resume, SavedOpportunity, User, UserProfile
from app.schemas import ApplicationCreate, ApplicationStatusUpdate, JobSearchRequest, SaveOpportunityRequest
from app.services.job_discovery import discover_and_rank_opportunities
from app.services.security import get_current_user

router = APIRouter(prefix="/api/jobs", tags=["Job & Internship Finder"])


def _build_candidate_dict(user: User, db: Session) -> dict:
    profile = db.query(UserProfile).filter(UserProfile.user_id == user.id).first()
    resume = (
        db.query(Resume)
        .filter(Resume.user_id == user.id)
        .order_by(Resume.is_primary.desc(), Resume.updated_at.desc())
        .first()
    )
    resume_text = ""
    resume_skills = []
    if resume:
        resume_skills = resume.technical_skills or []
        resume_text = " ".join(
            [
                resume.career_objective or "",
                resume.raw_extracted_text or "",
                " ".join(p.get("description", "") for p in (resume.projects or []) if isinstance(p, dict)),
            ]
        )

    merged_skills = list(dict.fromkeys(((profile.technical_skills if profile else []) or []) + resume_skills))
    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "headline": profile.headline if profile else "",
        "bio": profile.bio if profile else "",
        "location": profile.location if profile else "",
        "degree": profile.degree if profile else "",
        "experience_years": profile.experience_years if profile else 0.0,
        "target_role": profile.target_role if profile else "",
        "preferred_roles": profile.preferred_roles if profile else [],
        "preferred_locations": profile.preferred_locations if profile else [],
        "work_mode_preference": profile.work_mode_preference if profile else "Any",
        "technical_skills": merged_skills,
        "certifications": profile.certifications if profile else [],
        "resume_text": resume_text,
    }


@router.post("/discover")
async def discover_jobs(
    payload: JobSearchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    candidate = _build_candidate_dict(current_user, db)
    recalled = recall(db, current_user.id, topic="preferred roles career goals locations skills", mode="context", log_call=False)
    mem_ctx = recalled.get("content", "") if recalled.get("status") == "synced" else ""

    results = await discover_and_rank_opportunities(
        db=db,
        candidate_profile=candidate,
        query=payload.query,
        location=payload.location,
        job_type=payload.job_type,
        work_mode=payload.work_mode,
        include_live_sources=payload.include_live_sources,
        memory_context=mem_ctx,
    )

    top_titles = [f"{o['title']} ({o['match_score']}%)" for o in results["opportunities"][:3]]
    if top_titles:
        remember(
            db,
            current_user.id,
            f"Searched opportunities (query='{payload.query or results['generated_queries'][0]}'). Top AI matches: {', '.join(top_titles)}.",
            topic="recommended_opportunities",
        )

    return results


@router.get("/saved")
def get_saved_opportunities(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved = (
        db.query(SavedOpportunity)
        .filter(SavedOpportunity.user_id == current_user.id)
        .order_by(SavedOpportunity.created_at.desc())
        .all()
    )
    output = []
    for s in saved:
        if not s.job:
            continue
        output.append(
            {
                "saved_id": s.id,
                "job_id": s.job.id,
                "title": s.job.title,
                "company": s.job.company,
                "location": s.job.location,
                "work_mode": s.job.work_mode,
                "job_type": s.job.job_type,
                "source_platform": s.job.source_platform,
                "apply_url": s.job.apply_url,
                "required_skills": s.job.required_skills,
                "is_demo": s.job.is_demo,
                "match_score": s.match_score,
                "match_explanation": s.match_explanation,
                "saved_at": s.created_at,
            }
        )
    return {"saved": output}


@router.post("/save")
def save_opportunity(
    payload: SaveOpportunityRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    job = db.query(JobListing).filter(JobListing.id == payload.job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job listing not found in database.")

    existing = (
        db.query(SavedOpportunity)
        .filter(SavedOpportunity.user_id == current_user.id, SavedOpportunity.job_id == payload.job_id)
        .first()
    )
    if existing:
        return {"saved": existing, "message": "Already saved."}

    saved = SavedOpportunity(
        user_id=current_user.id,
        job_id=payload.job_id,
        match_score=payload.match_score,
        match_explanation=payload.match_explanation,
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    saved_out = {"id": saved.id, "job_id": saved.job_id, "match_score": saved.match_score, "created_at": saved.created_at}

    remember(
        db,
        current_user.id,
        f"Saved opportunity '{job.title}' at {job.company} (AI match {payload.match_score}%).",
        topic="saved_opportunity",
    )
    return {"saved": saved_out, "message": "Opportunity saved."}


@router.delete("/save/{saved_id}")
def unsave_opportunity(
    saved_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(SavedOpportunity).filter(SavedOpportunity.id == saved_id, SavedOpportunity.user_id == current_user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Saved opportunity not found.")
    db.delete(row)
    db.commit()
    return {"deleted": True}


@router.get("/applications")
def list_applications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    apps = (
        db.query(Application)
        .filter(Application.user_id == current_user.id)
        .order_by(Application.updated_at.desc())
        .all()
    )
    return {"applications": apps}


@router.post("/applications")
def create_application(
    payload: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app_row = Application(
        user_id=current_user.id,
        job_id=payload.job_id,
        target_title=payload.target_title,
        target_company=payload.target_company,
        source_platform=payload.source_platform,
        apply_url=payload.apply_url,
        status=payload.status,
        notes=payload.notes,
        match_score=payload.match_score,
    )
    db.add(app_row)
    db.commit()
    db.refresh(app_row)
    app_out = {
        "id": app_row.id,
        "job_id": app_row.job_id,
        "target_title": app_row.target_title,
        "target_company": app_row.target_company,
        "source_platform": app_row.source_platform,
        "apply_url": app_row.apply_url,
        "status": app_row.status,
        "notes": app_row.notes,
        "match_score": app_row.match_score,
        "applied_at": app_row.applied_at,
        "updated_at": app_row.updated_at,
    }

    remember(
        db,
        current_user.id,
        f"Applied/tracked '{payload.target_title}' at {payload.target_company} with status '{payload.status}'.",
        topic="application_tracked",
    )
    return {"application": app_out}


@router.patch("/applications/{app_id}")
def update_application_status(
    app_id: int,
    payload: ApplicationStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    app_row = db.query(Application).filter(Application.id == app_id, Application.user_id == current_user.id).first()
    if not app_row:
        raise HTTPException(status_code=404, detail="Application not found.")
    app_row.status = payload.status
    if payload.notes is not None:
        app_row.notes = payload.notes
    db.commit()
    db.refresh(app_row)
    return {"application": app_row}
