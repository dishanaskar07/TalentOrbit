from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.matching.engine import compute_employer_candidate_match
from app.memory import remember
from app.models import HiringRequirement, Resume, SavedCandidate, User, UserProfile
from app.schemas import CandidateStageUpdate, HiringRequirementCreate, SaveCandidateRequest
from app.services.security import get_current_user

router = APIRouter(prefix="/api/employer", tags=["AI Talent Finder"])


@router.get("/requirements")
def list_requirements(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reqs = (
        db.query(HiringRequirement)
        .filter(HiringRequirement.employer_id == current_user.id)
        .order_by(HiringRequirement.created_at.desc())
        .all()
    )
    if not reqs and current_user.role == "employer":
        reqs = db.query(HiringRequirement).order_by(HiringRequirement.created_at.desc()).limit(5).all()
    return {"requirements": reqs}


@router.post("/requirements", status_code=status.HTTP_201_CREATED)
def create_requirement(
    payload: HiringRequirementCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = HiringRequirement(
        employer_id=current_user.id,
        company_name=payload.company_name,
        title=payload.title,
        description=payload.description,
        required_qualifications=payload.required_qualifications,
        required_skills=payload.required_skills,
        preferred_skills=payload.preferred_skills,
        experience_level=payload.experience_level,
        min_experience_years=payload.min_experience_years,
        location=payload.location,
        work_mode=payload.work_mode,
        salary_range=payload.salary_range,
        is_demo=False,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    req_out = {
        "id": req.id,
        "employer_id": req.employer_id,
        "company_name": req.company_name,
        "title": req.title,
        "description": req.description,
        "required_qualifications": req.required_qualifications or [],
        "required_skills": req.required_skills or [],
        "preferred_skills": req.preferred_skills or [],
        "experience_level": req.experience_level,
        "min_experience_years": req.min_experience_years,
        "location": req.location,
        "work_mode": req.work_mode,
        "salary_range": req.salary_range,
        "status": req.status,
        "is_demo": req.is_demo,
    }

    remember(
        db,
        current_user.id,
        f"Employer {payload.company_name} created hiring requirement '{payload.title}'. Required skills: {', '.join(payload.required_skills)}. Qualifications: {', '.join(payload.required_qualifications)}.",
        topic="employer_hiring_requirement",
    )
    return {"requirement": req_out}


@router.get("/requirements/{req_id}/search-candidates")
def search_candidates_for_requirement(
    req_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    req = db.query(HiringRequirement).filter(HiringRequirement.id == req_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Hiring requirement not found.")

    req_dict = {
        "title": req.title,
        "description": req.description,
        "required_qualifications": req.required_qualifications or [],
        "required_skills": req.required_skills or [],
        "preferred_skills": req.preferred_skills or [],
        "experience_level": req.experience_level,
        "min_experience_years": req.min_experience_years,
        "location": req.location,
        "work_mode": req.work_mode,
    }

    # PRIVACY GUARD: Only include candidate profiles where is_discoverable is explicitly True
    candidate_profiles = (
        db.query(UserProfile)
        .join(User, User.id == UserProfile.user_id)
        .filter(
            User.is_active == True,
            User.role.in_(["student", "job_seeker", "freelancer"]),
            UserProfile.is_discoverable == True,
        )
        .all()
    )

    ranked = []
    for prof in candidate_profiles:
        cand_user = prof.user
        resume = (
            db.query(Resume)
            .filter(Resume.user_id == cand_user.id)
            .order_by(Resume.is_primary.desc(), Resume.updated_at.desc())
            .first()
        )
        resume_text = ""
        if resume:
            resume_text = " ".join(
                [
                    resume.career_objective or "",
                    resume.raw_extracted_text or "",
                    " ".join(p.get("description", "") for p in (resume.projects or []) if isinstance(p, dict)),
                ]
            )
        cand_dict = {
            "user_id": cand_user.id,
            "full_name": cand_user.full_name,
            "role": cand_user.role,
            "headline": prof.headline or "",
            "bio": prof.bio or "",
            "location": prof.location or "",
            "degree": prof.degree or "",
            "university": prof.university or "",
            "experience_years": prof.experience_years or 0.0,
            "preferred_locations": prof.preferred_locations or [],
            "work_mode_preference": prof.work_mode_preference or "Any",
            "technical_skills": prof.technical_skills or [],
            "certifications": prof.certifications or [],
            "achievements": prof.achievements or [],
            "resume_text": resume_text,
        }
        match = compute_employer_candidate_match(cand_dict, req_dict)
        ranked.append(
            {
                "user_id": cand_user.id,
                "full_name": cand_user.full_name,
                "role": cand_user.role,
                "headline": prof.headline or "",
                "location": prof.location or "",
                "degree": prof.degree or "",
                "university": prof.university or "",
                "experience_years": prof.experience_years or 0.0,
                "technical_skills": prof.technical_skills or [],
                "certifications": prof.certifications or [],
                "achievements": prof.achievements or [],
                **match,
            }
        )

    ranked.sort(key=lambda x: x["match_score"], reverse=True)

    remember(
        db,
        current_user.id,
        f"Searched discoverable candidates for '{req.title}'. Found {len(ranked)} matching profiles.",
        topic="employer_candidate_search",
    )
    return {"requirement": req, "candidates": ranked}


@router.get("/pipeline")
def get_recruitment_pipeline(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    saved = (
        db.query(SavedCandidate)
        .filter(SavedCandidate.employer_id == current_user.id)
        .order_by(SavedCandidate.updated_at.desc())
        .all()
    )
    items = []
    for s in saved:
        cand = db.query(User).filter(User.id == s.candidate_user_id).first()
        prof = db.query(UserProfile).filter(UserProfile.user_id == s.candidate_user_id).first()
        items.append(
            {
                "id": s.id,
                "candidate_user_id": s.candidate_user_id,
                "candidate_name": cand.full_name if cand else "Candidate",
                "headline": prof.headline if prof else "",
                "requirement_id": s.requirement_id,
                "stage": s.stage,
                "notes": s.notes,
                "match_score": s.match_score,
                "updated_at": s.updated_at,
            }
        )
    return {"pipeline": items}


@router.post("/pipeline")
def save_candidate_to_pipeline(
    payload: SaveCandidateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cand_prof = db.query(UserProfile).filter(UserProfile.user_id == payload.candidate_user_id).first()
    if not cand_prof or not cand_prof.is_discoverable:
        raise HTTPException(status_code=403, detail="Candidate profile is not discoverable.")

    existing = (
        db.query(SavedCandidate)
        .filter(
            SavedCandidate.employer_id == current_user.id,
            SavedCandidate.candidate_user_id == payload.candidate_user_id,
        )
        .first()
    )
    if existing:
        existing.stage = payload.stage
        existing.notes = payload.notes
        db.commit()
        db.refresh(existing)
        return {"saved_candidate": existing}

    item = SavedCandidate(
        employer_id=current_user.id,
        candidate_user_id=payload.candidate_user_id,
        requirement_id=payload.requirement_id,
        stage=payload.stage,
        notes=payload.notes,
        match_score=payload.match_score,
        match_explanation=payload.match_explanation,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return {"saved_candidate": item}


@router.patch("/pipeline/{pipeline_id}")
def update_pipeline_stage(
    pipeline_id: int,
    payload: CandidateStageUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(SavedCandidate).filter(SavedCandidate.id == pipeline_id, SavedCandidate.employer_id == current_user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Saved candidate not found.")
    row.stage = payload.stage
    if payload.notes is not None:
        row.notes = payload.notes
    db.commit()
    db.refresh(row)
    return {"saved_candidate": row}
