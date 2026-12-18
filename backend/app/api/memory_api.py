from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.memory import correct_memory, forget, get_memory_overview, recall, remember
from app.models import User
from app.schemas import CorrectMemoryRequest, ForgetRequest, RecallRequest, RememberRequest
from app.services.security import get_current_user

router = APIRouter(prefix="/api/memory", tags=["Geniffy Memory"])


@router.get("/overview")
def memory_overview(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns Geniffy configuration status, live briefing/recall, PostgreSQL snapshot, and Geniffy activity log."""
    return get_memory_overview(db, current_user.id)


@router.post("/remember")
def remember_fact(
    payload: RememberRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return remember(db, current_user.id, payload.information, topic=payload.topic, wait_for_learn=True)


@router.post("/recall")
def recall_memory(
    payload: RecallRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return recall(db, current_user.id, topic=payload.topic, mode=payload.mode, log_call=True)


@router.post("/correct")
def correct_fact(
    payload: CorrectMemoryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return correct_memory(
        db,
        current_user.id,
        new_information=payload.new_information,
        memory_id=payload.memory_id,
        old_information=payload.old_information,
    )


@router.post("/sync-profile")
def sync_profile_to_geniffy(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Sync structured user profile facts from database into the user's Geniffy space."""
    overview = get_memory_overview(db, current_user.id)
    facts = overview.get("structured_facts") or []
    summary_text = " | ".join(f"{f['category']}: {f['text']}" for f in facts)
    return remember(
        db,
        current_user.id,
        summary_text or f"Profile for {current_user.full_name} ({current_user.role}).",
        topic="profile_sync",
        wait_for_learn=True,
    )


@router.post("/forget")
def forget_memory(
    payload: ForgetRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return forget(
        db,
        current_user.id,
        information=payload.information,
        memory_id=payload.memory_id,
        erase_all=payload.erase_all,
    )
