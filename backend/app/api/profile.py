from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.memory import correct_memory, remember
from app.models import User, UserProfile
from app.schemas import ProfileOut, ProfileUpdate
from app.services.security import get_current_user

router = APIRouter(prefix="/api/profile", tags=["Profile"])


def _build_profile_memory_summary(user: User, profile: UserProfile) -> str:
    parts = [f"User {user.full_name} (Role: {user.role})"]
    if profile.target_role:
        parts.append(f"Target role: {profile.target_role}.")
    if profile.preferred_roles:
        parts.append(f"Preferred roles: {', '.join(profile.preferred_roles)}.")
    if profile.preferred_locations or profile.location:
        locs = profile.preferred_locations or [profile.location]
        parts.append(f"Preferred locations: {', '.join(locs)}.")
    if profile.technical_skills:
        parts.append(f"Technical skills: {', '.join(profile.technical_skills)}.")
    if profile.university or profile.degree:
        parts.append(f"Education: {profile.degree} at {profile.university} ({profile.graduation_year}).")
    if user.role == "freelancer":
        parts.append(
            f"Freelancer preferences: categories={', '.join(profile.preferred_categories or [])}, "
            f"rate=${profile.hourly_rate}/hr, availability={profile.availability}."
        )
    if user.role in ("client", "employer"):
        parts.append(
            f"Organization: {profile.company_name} ({profile.industry}). "
            f"Budget/Hiring preference: {profile.budget_preference}."
        )
    return " ".join(parts)


@router.get("", response_model=ProfileOut)
def get_my_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return ProfileOut.model_validate(profile)


@router.put("", response_model=dict)
def update_my_profile(
    payload: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not profile:
        profile = UserProfile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    old_skills = list(profile.technical_skills or [])
    old_target = profile.target_role or ""

    update_data = payload.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    summary = _build_profile_memory_summary(current_user, profile)

    # If target role changed, use correction workflow; otherwise remember updated profile
    if payload.target_role is not None and old_target and payload.target_role != old_target:
        mem_result = correct_memory(
            db,
            current_user.id,
            new_information=f"Updated target role to '{payload.target_role}'. {summary}",
            old_information=f"Previous target role: '{old_target}'",
        )
    else:
        mem_result = remember(db, current_user.id, summary, topic="profile_update")

    # Also log newly acquired skills explicitly if skills expanded
    new_skills = [s for s in (profile.technical_skills or []) if s not in old_skills]
    if new_skills and old_skills:
        remember(
            db,
            current_user.id,
            f"User acquired new skills: {', '.join(new_skills)}. Full skill set: {', '.join(profile.technical_skills or [])}.",
            topic="skill_acquisition",
        )

    return {
        "profile": ProfileOut.model_validate(profile),
        "geniffy_sync": mem_result,
    }
