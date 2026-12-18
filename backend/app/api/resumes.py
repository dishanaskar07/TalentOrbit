from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.ai.llm_service import analyze_resume_text, compute_ats_score, enhance_resume_content
from app.database import get_db
from app.memory import recall, remember
from app.models import Resume, User, UserProfile
from app.schemas import ResumeEnhanceRequest, ResumePayload
from app.services.pdf_service import extract_text_from_pdf, generate_resume_pdf
from app.services.security import get_current_user

router = APIRouter(prefix="/api/resumes", tags=["AI Resume Builder"])


def _resume_to_dict(r: Resume) -> dict:
    return {
        "id": r.id,
        "user_id": r.user_id,
        "title": r.title,
        "template_id": r.template_id,
        "full_name": r.full_name,
        "email": r.email,
        "phone": r.phone,
        "location": r.location,
        "career_objective": r.career_objective,
        "education": r.education or [],
        "technical_skills": r.technical_skills or [],
        "soft_skills": r.soft_skills or [],
        "projects": r.projects or [],
        "certifications": r.certifications or [],
        "work_experience": r.work_experience or [],
        "internships": r.internships or [],
        "achievements": r.achievements or [],
        "raw_extracted_text": r.raw_extracted_text or "",
        "ats_score": r.ats_score,
        "ai_feedback": r.ai_feedback or {},
        "is_primary": r.is_primary,
        "created_at": r.created_at,
        "updated_at": r.updated_at,
    }


@router.get("")
def list_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.updated_at.desc())
        .all()
    )
    return {"resumes": [_resume_to_dict(r) for r in items]}


@router.post("", status_code=status.HTTP_201_CREATED)
def create_resume(
    payload: ResumePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    data = payload.model_dump()
    ats = compute_ats_score(data)

    if payload.is_primary:
        db.query(Resume).filter(Resume.user_id == current_user.id).update({"is_primary": False})

    resume = Resume(
        user_id=current_user.id,
        **data,
        ats_score=ats["ats_score"],
        ai_feedback=ats,
    )
    db.add(resume)

    # Sync primary resume skills back to profile if profile lacks skills
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile and payload.technical_skills:
        merged = list(dict.fromkeys((profile.technical_skills or []) + payload.technical_skills))
        profile.technical_skills = merged

    db.commit()
    db.refresh(resume)
    resume_out = _resume_to_dict(resume)

    mem_res = remember(
        db,
        current_user.id,
        f"Saved resume '{resume_out['title']}' (ATS score {ats['ats_score']}%). Skills: {', '.join(resume_out['technical_skills'])}. Objective: {resume_out['career_objective']}",
        topic="resume_saved",
    )

    return {"resume": resume_out, "ats": ats, "geniffy_sync": mem_res}


@router.put("/{resume_id}")
def update_resume(
    resume_id: int,
    payload: ResumePayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    data = payload.model_dump()
    ats = compute_ats_score(data)
    if payload.is_primary:
        db.query(Resume).filter(Resume.user_id == current_user.id, Resume.id != resume_id).update({"is_primary": False})

    for k, v in data.items():
        setattr(resume, k, v)
    resume.ats_score = ats["ats_score"]
    resume.ai_feedback = ats
    db.commit()
    db.refresh(resume)
    resume_out = _resume_to_dict(resume)

    mem_res = remember(
        db,
        current_user.id,
        f"Updated resume '{resume_out['title']}' (ATS {ats['ats_score']}%). Technical skills: {', '.join(resume_out['technical_skills'])}.",
        topic="resume_updated",
    )
    return {"resume": resume_out, "ats": ats, "geniffy_sync": mem_res}


@router.post("/enhance")
async def ai_enhance_resume(
    payload: ResumeEnhanceRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    recalled = recall(
        db,
        current_user.id,
        topic=payload.target_role or "career goals skills target role resume",
        mode="briefing",
        log_call=True,
    )
    mem_ctx = recalled.get("content", "") if recalled.get("status") == "synced" else "Nothing is known about this user yet."
    enhanced = await enhance_resume_content(payload.model_dump(), memory_context=mem_ctx)
    return {"enhanced": enhanced, "memory_context_used": mem_ctx}


@router.post("/upload-analyze")
async def upload_and_analyze_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Please upload a PDF file.")
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="PDF file must be under 5 MB.")

    try:
        raw_text = extract_text_from_pdf(content)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse PDF: {exc}")

    if not raw_text.strip():
        raise HTTPException(status_code=400, detail="No selectable text could be extracted from this PDF.")

    analysis = await analyze_resume_text(raw_text)

    # Save parsed resume snapshot
    resume = Resume(
        user_id=current_user.id,
        title=f"Uploaded: {file.filename}",
        template_id="ats_classic",
        full_name=analysis.get("probable_name") or current_user.full_name,
        email=analysis.get("email") or current_user.email,
        phone=analysis.get("phone") or "",
        technical_skills=analysis.get("technical_skills") or [],
        raw_extracted_text=raw_text[:15000],
        ats_score=float(analysis.get("ats_score") or 70.0),
        ai_feedback=analysis,
        is_primary=False,
    )
    db.add(resume)

    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if profile and analysis.get("technical_skills"):
        profile.technical_skills = list(dict.fromkeys((profile.technical_skills or []) + analysis["technical_skills"]))

    db.commit()
    db.refresh(resume)
    resume_out = _resume_to_dict(resume)

    mem_res = remember(
        db,
        current_user.id,
        f"Uploaded and analyzed PDF resume '{file.filename}'. Extracted skills: {', '.join(analysis.get('technical_skills', []))}. Suggested roles: {', '.join(analysis.get('suggested_roles', []))}.",
        topic="resume_uploaded",
    )

    return {
        "resume": resume_out,
        "analysis": analysis,
        "extracted_preview": raw_text[:1200],
        "geniffy_sync": mem_res,
    }


@router.get("/{resume_id}/pdf")
def download_resume_pdf(
    resume_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found.")

    pdf_bytes = generate_resume_pdf(
        {
            "template_id": resume.template_id,
            "full_name": resume.full_name or current_user.full_name,
            "email": resume.email or current_user.email,
            "phone": resume.phone,
            "location": resume.location,
            "career_objective": resume.career_objective,
            "education": resume.education,
            "technical_skills": resume.technical_skills,
            "soft_skills": resume.soft_skills,
            "projects": resume.projects,
            "certifications": resume.certifications,
            "work_experience": resume.work_experience,
            "internships": resume.internships,
            "achievements": resume.achievements,
        }
    )
    safe_name = (resume.title or "talentorbit_resume").replace(" ", "_")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.pdf"'},
    )
