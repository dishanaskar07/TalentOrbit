from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    Application,
    FreelancerProject,
    HiringRequirement,
    MemoryActivityLog,
    ProjectProposal,
    Resume,
    SavedCandidate,
    SavedOpportunity,
    SkillGapAnalysis,
    User,
    UserProfile,
)
from app.services.security import get_current_user

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard Overview"])


@router.get("/overview")
def get_dashboard_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    resumes_count = db.query(Resume).filter(Resume.user_id == current_user.id).count()
    primary_resume = (
        db.query(Resume)
        .filter(Resume.user_id == current_user.id)
        .order_by(Resume.is_primary.desc(), Resume.updated_at.desc())
        .first()
    )
    saved_count = db.query(SavedOpportunity).filter(SavedOpportunity.user_id == current_user.id).count()
    apps_count = db.query(Application).filter(Application.user_id == current_user.id).count()
    latest_skill_gap = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.user_id == current_user.id)
        .order_by(SkillGapAnalysis.updated_at.desc())
        .first()
    )
    memory_count = db.query(MemoryActivityLog).filter(MemoryActivityLog.user_id == current_user.id).count()
    synced_memory_count = (
        db.query(MemoryActivityLog)
        .filter(MemoryActivityLog.user_id == current_user.id, MemoryActivityLog.status == "synced")
        .count()
    )

    role_metrics = {}
    if current_user.role == "freelancer":
        role_metrics = {
            "open_projects": db.query(FreelancerProject).filter(FreelancerProject.status == "open").count(),
            "submitted_proposals": db.query(ProjectProposal).filter(ProjectProposal.freelancer_id == current_user.id).count(),
            "hourly_rate": profile.hourly_rate if profile else 0,
        }
    elif current_user.role == "client":
        my_proj_ids = [
            p.id for p in db.query(FreelancerProject).filter(FreelancerProject.client_id == current_user.id).all()
        ]
        client_proposals = (
            db.query(ProjectProposal).filter(ProjectProposal.project_id.in_(my_proj_ids or [-1])).count()
        )
        role_metrics = {
            "my_projects": len(my_proj_ids),
            "proposals_received": client_proposals,
            "available_freelancers": db.query(User).filter(User.role == "freelancer").count(),
        }
    elif current_user.role == "employer":
        role_metrics = {
            "active_requirements": db.query(HiringRequirement).filter(HiringRequirement.employer_id == current_user.id).count(),
            "discoverable_candidates": db.query(UserProfile).join(User, User.id == UserProfile.user_id).filter(User.role.in_(["student", "job_seeker", "freelancer"]), UserProfile.is_discoverable == True).count(),
            "pipeline_candidates": db.query(SavedCandidate).filter(SavedCandidate.employer_id == current_user.id).count(),
        }

    return {
        "role": current_user.role,
        "full_name": current_user.full_name,
        "skills_count": len(profile.technical_skills or []) if profile else 0,
        "resumes_count": resumes_count,
        "top_ats_score": primary_resume.ats_score if primary_resume else 0,
        "saved_opportunities_count": saved_count,
        "applications_count": apps_count,
        "readiness_score": latest_skill_gap.readiness_score if latest_skill_gap else 0,
        "missing_skills_count": len(latest_skill_gap.missing_skills or []) if latest_skill_gap else 0,
        "memory_events_count": memory_count,
        "geniffy_synced_count": synced_memory_count,
        "role_metrics": role_metrics,
    }
