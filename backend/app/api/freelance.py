from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.matching.engine import compute_freelancer_project_match
from app.memory import remember
from app.models import FreelancerProject, ProjectProposal, User, UserProfile
from app.schemas import FreelancerProjectCreate, InviteFreelancerRequest, ProposalCreate
from app.services.security import get_current_user

router = APIRouter(prefix="/api/freelance", tags=["Freelancer-Client Marketplace"])


def _freelancer_to_dict(user: User, profile: UserProfile) -> dict:
    return {
        "user_id": user.id,
        "full_name": user.full_name,
        "headline": profile.headline or "",
        "bio": profile.bio or "",
        "location": profile.location or "",
        "experience_years": profile.experience_years or 0.0,
        "hourly_rate": profile.hourly_rate or 0.0,
        "availability": profile.availability or "Available",
        "technical_skills": profile.technical_skills or [],
        "preferred_categories": profile.preferred_categories or [],
        "portfolio_url": profile.portfolio_url or "",
        "portfolio_projects": profile.portfolio_projects or [],
    }


def _project_to_dict(p: FreelancerProject) -> dict:
    return {
        "id": p.id,
        "client_id": p.client_id,
        "title": p.title,
        "description": p.description,
        "category": p.category,
        "required_skills": p.required_skills or [],
        "budget_min": p.budget_min,
        "budget_max": p.budget_max,
        "budget_type": p.budget_type,
        "duration": p.duration,
        "experience_level": p.experience_level,
        "work_mode": p.work_mode,
        "status": p.status,
        "is_demo": p.is_demo,
    }


@router.get("/projects")
def list_projects_with_match(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List open client projects. If user is a freelancer, rank by AI match score."""
    projects = db.query(FreelancerProject).order_by(FreelancerProject.created_at.desc()).all()
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    items = []
    for p in projects:
        p_dict = _project_to_dict(p)
        if current_user.role == "freelancer" and profile:
            match = compute_freelancer_project_match(_freelancer_to_dict(current_user, profile), p_dict)
            p_dict.update(match)
        items.append(p_dict)

    if current_user.role == "freelancer":
        items.sort(key=lambda x: x.get("match_score", 0), reverse=True)

    return {"projects": items}


@router.post("/projects", status_code=status.HTTP_201_CREATED)
def create_project(
    payload: FreelancerProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = FreelancerProject(
        client_id=current_user.id,
        title=payload.title,
        description=payload.description,
        category=payload.category,
        required_skills=payload.required_skills,
        budget_min=payload.budget_min,
        budget_max=payload.budget_max,
        budget_type=payload.budget_type,
        duration=payload.duration,
        experience_level=payload.experience_level,
        work_mode=payload.work_mode,
        is_demo=False,
    )
    db.add(project)
    db.commit()
    db.refresh(project)

    remember(
        db,
        current_user.id,
        f"Client submitted project '{project.title}' ({project.category}). Required skills: {', '.join(project.required_skills or [])}. Budget: ${project.budget_min}-${project.budget_max} ({project.budget_type}).",
        topic="client_project_created",
    )

    return {"project": _project_to_dict(project)}


@router.get("/projects/{project_id}/recommended-freelancers")
def recommend_freelancers_for_project(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = db.query(FreelancerProject).filter(FreelancerProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    p_dict = _project_to_dict(project)
    freelancer_users = db.query(User).filter(User.role == "freelancer", User.is_active == True).all()

    ranked = []
    for fu in freelancer_users:
        prof = db.query(UserProfile).filter(UserProfile.user_id == fu.id).first()
        if not prof:
            continue
        fl_dict = _freelancer_to_dict(fu, prof)
        match = compute_freelancer_project_match(fl_dict, p_dict)
        ranked.append({**fl_dict, **match})

    ranked.sort(key=lambda x: x["match_score"], reverse=True)
    return {"project": p_dict, "freelancers": ranked}


@router.post("/projects/{project_id}/apply")
def apply_to_project(
    project_id: int,
    payload: ProposalCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = db.query(FreelancerProject).filter(FreelancerProject.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    match = (
        compute_freelancer_project_match(_freelancer_to_dict(current_user, profile), _project_to_dict(project))
        if profile
        else {"match_score": 0.0, "explanation": []}
    )

    proposal = ProjectProposal(
        project_id=project_id,
        freelancer_id=current_user.id,
        cover_letter=payload.cover_letter,
        proposed_rate=payload.proposed_rate,
        estimated_duration=payload.estimated_duration,
        status="pending",
        match_score=match["match_score"],
        match_explanation={"explanation": match.get("explanation", [])},
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    prop_out = {
        "id": proposal.id,
        "project_id": proposal.project_id,
        "freelancer_id": proposal.freelancer_id,
        "cover_letter": proposal.cover_letter,
        "proposed_rate": proposal.proposed_rate,
        "estimated_duration": proposal.estimated_duration,
        "status": proposal.status,
        "match_score": proposal.match_score,
    }

    remember(
        db,
        current_user.id,
        f"Freelancer applied to project '{project.title}' at proposed rate ${payload.proposed_rate}.",
        topic="freelancer_proposal",
    )
    return {"proposal": prop_out}


@router.post("/invite")
def client_invite_freelancer(
    payload: InviteFreelancerRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = db.query(FreelancerProject).filter(FreelancerProject.id == payload.project_id).first()
    freelancer = db.query(User).filter(User.id == payload.freelancer_id, User.role == "freelancer").first()
    if not project or not freelancer:
        raise HTTPException(status_code=404, detail="Project or freelancer not found.")

    proposal = ProjectProposal(
        project_id=payload.project_id,
        freelancer_id=payload.freelancer_id,
        cover_letter=payload.message or f"Client {current_user.full_name} invited you to discuss '{project.title}'.",
        status="invited",
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    inv_out = {
        "id": proposal.id,
        "project_id": proposal.project_id,
        "freelancer_id": proposal.freelancer_id,
        "status": proposal.status,
    }

    remember(
        db,
        current_user.id,
        f"Selected/invited freelancer {freelancer.full_name} for project '{project.title}'.",
        topic="client_freelancer_selection",
    )
    return {"invitation": inv_out, "message": f"Invitation sent to {freelancer.full_name}."}


@router.get("/proposals")
def list_my_proposals(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role in ("client", "employer"):
        my_project_ids = [
            p.id for p in db.query(FreelancerProject).filter(FreelancerProject.client_id == current_user.id).all()
        ]
        proposals = (
            db.query(ProjectProposal)
            .filter(ProjectProposal.project_id.in_(my_project_ids or [-1]))
            .order_by(ProjectProposal.created_at.desc())
            .all()
        )
    else:
        proposals = (
            db.query(ProjectProposal)
            .filter(ProjectProposal.freelancer_id == current_user.id)
            .order_by(ProjectProposal.created_at.desc())
            .all()
        )

    enriched = []
    for prop in proposals:
        enriched.append(
            {
                "id": prop.id,
                "project_id": prop.project_id,
                "project_title": prop.project.title if prop.project else "",
                "freelancer_id": prop.freelancer_id,
                "freelancer_name": prop.freelancer.full_name if prop.freelancer else "",
                "cover_letter": prop.cover_letter,
                "proposed_rate": prop.proposed_rate,
                "estimated_duration": prop.estimated_duration,
                "status": prop.status,
                "match_score": prop.match_score,
                "created_at": prop.created_at,
            }
        )
    return {"proposals": enriched}
