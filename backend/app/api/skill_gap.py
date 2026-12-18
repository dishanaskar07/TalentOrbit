from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.llm_service import build_skill_gap_roadmap
from app.database import get_db
from app.matching.engine import normalize_skill
from app.memory import correct_memory, recall, remember
from app.models import SkillGapAnalysis, User, UserProfile
from app.schemas import SkillGapRequest, SkillProgressUpdate
from app.services.security import get_current_user

router = APIRouter(prefix="/api/skill-gap", tags=["Smart Skill Gap Analyzer"])


def _skill_gap_to_dict(a: SkillGapAnalysis) -> dict:
    return {
        "id": a.id,
        "user_id": a.user_id,
        "target_role": a.target_role,
        "current_skills": a.current_skills or [],
        "required_skills": a.required_skills or [],
        "missing_skills": a.missing_skills or [],
        "completed_skills": a.completed_skills or [],
        "roadmap": a.roadmap or [],
        "readiness_score": a.readiness_score,
        "created_at": a.created_at,
        "updated_at": a.updated_at,
    }


@router.get("")
def list_skill_gap_analyses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    analyses = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.user_id == current_user.id)
        .order_by(SkillGapAnalysis.updated_at.desc())
        .all()
    )
    return {"analyses": [_skill_gap_to_dict(a) for a in analyses]}


@router.post("/analyze")
async def analyze_skill_gap(
    payload: SkillGapRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    current_skills = payload.current_skills if payload.current_skills is not None else ((profile.technical_skills if profile else []) or [])

    recalled = recall(
        db,
        current_user.id,
        topic=f"{payload.target_role} skill gaps completed skills learning progress",
        mode="briefing",
        log_call=True,
    )
    mem_ctx = recalled.get("content", "") if recalled.get("status") == "synced" else "Nothing is known about this user yet."

    prev = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.user_id == current_user.id, SkillGapAnalysis.target_role.ilike(payload.target_role.strip()))
        .first()
    )
    prev_completed = prev.completed_skills if prev else []

    result = await build_skill_gap_roadmap(
        target_role=payload.target_role.strip(),
        current_skills=current_skills,
        job_description=payload.job_description,
        completed_skills=prev_completed,
        memory_context=mem_ctx,
    )

    if prev:
        prev.current_skills = result["current_skills"]
        prev.required_skills = result["required_skills"]
        prev.missing_skills = result["missing_skills"]
        prev.completed_skills = result["completed_skills"]
        prev.roadmap = result["roadmap"]
        prev.readiness_score = result["readiness_score"]
        analysis = prev
    else:
        analysis = SkillGapAnalysis(
            user_id=current_user.id,
            target_role=result["target_role"],
            current_skills=result["current_skills"],
            required_skills=result["required_skills"],
            missing_skills=result["missing_skills"],
            completed_skills=result["completed_skills"],
            roadmap=result["roadmap"],
            readiness_score=result["readiness_score"],
        )
        db.add(analysis)

    db.commit()
    db.refresh(analysis)
    analysis_out = _skill_gap_to_dict(analysis)

    mem_res = remember(
        db,
        current_user.id,
        f"Skill gap analysis for '{analysis_out['target_role']}': readiness {analysis_out['readiness_score']}%. Current skills: {', '.join(analysis_out['current_skills'])}. Identified missing skills: {', '.join(analysis_out['missing_skills'])}.",
        topic="skill_gap_analysis",
    )

    return {"analysis": analysis_out, "geniffy_sync": mem_res, "memory_context_used": mem_ctx}


@router.patch("/{analysis_id}/progress")
def update_skill_progress(
    analysis_id: int,
    payload: SkillProgressUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    analysis = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.id == analysis_id, SkillGapAnalysis.user_id == current_user.id)
        .first()
    )
    if not analysis:
        raise HTTPException(status_code=404, detail="Skill gap analysis not found.")

    target_norm = normalize_skill(payload.skill)
    roadmap = [dict(item) for item in (analysis.roadmap or [])]
    completed = list(analysis.completed_skills or [])
    current_skills = list(analysis.current_skills or [])
    missing = list(analysis.missing_skills or [])

    for item in roadmap:
        if normalize_skill(item.get("skill", "")) == target_norm:
            item["status"] = "completed" if payload.completed else "pending"

    if payload.completed:
        if not any(normalize_skill(s) == target_norm for s in completed):
            completed.append(payload.skill)
        if not any(normalize_skill(s) == target_norm for s in current_skills):
            current_skills.append(payload.skill)
        missing = [s for s in missing if normalize_skill(s) != target_norm]

        # Also promote acquired skill into UserProfile!
        profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
        if profile:
            prof_skills = list(profile.technical_skills or [])
            if not any(normalize_skill(s) == target_norm for s in prof_skills):
                prof_skills.append(payload.skill)
                profile.technical_skills = prof_skills
    else:
        completed = [s for s in completed if normalize_skill(s) != target_norm]
        if not any(normalize_skill(s) == target_norm for s in missing):
            missing.append(payload.skill)

    total_req = max(len(analysis.required_skills or []), 1)
    readiness = round(((total_req - len(missing)) / total_req) * 100.0, 1)

    analysis.roadmap = roadmap
    analysis.completed_skills = completed
    analysis.current_skills = current_skills
    analysis.missing_skills = missing
    analysis.readiness_score = readiness
    db.commit()
    db.refresh(analysis)
    analysis_out = _skill_gap_to_dict(analysis)

    if payload.completed:
        mem_res = correct_memory(
            db,
            current_user.id,
            new_information=f"Learning progress update for '{analysis_out['target_role']}': user completed '{payload.skill}'. Readiness increased to {readiness}%. Remaining missing skills: {', '.join(missing) or 'None'}.",
            old_information=f"Previously missing skill '{payload.skill}' for '{analysis_out['target_role']}'",
        )
    else:
        mem_res = remember(
            db,
            current_user.id,
            f"Re-opened learning item '{payload.skill}' for '{analysis_out['target_role']}'.",
            topic="skill_progress",
        )

    return {"analysis": analysis_out, "geniffy_sync": mem_res}
