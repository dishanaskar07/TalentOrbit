import logging
from typing import Any, Dict, List, Optional

from geniffy import APIConnectionError, AuthenticationError, Geniffy, GeniffyError
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models import MemoryActivityLog, Resume, SkillGapAnalysis, User, UserProfile

logger = logging.getLogger("talentorbit.memory")
settings = get_settings()

_client_instance: Optional[Geniffy] = None


def space_name_for(user_id: int) -> str:
    return f"talentorbit_user_{user_id}"


def is_geniffy_configured() -> bool:
    key = (settings.GENIFFY_API_KEY or "").strip()
    if not key:
        return False
    lowered = key.lower()
    if lowered.startswith("your_") or "placeholder" in lowered or "here" in lowered:
        return False
    return True


def _get_client() -> Optional[Geniffy]:
    global _client_instance
    if not is_geniffy_configured():
        return None
    if _client_instance is None:
        try:
            _client_instance = Geniffy(api_key=settings.GENIFFY_API_KEY, timeout=15.0)
        except AuthenticationError as exc:
            logger.warning("Geniffy API key rejected by SDK validation: %s", exc)
            return None
        except Exception as exc:
            logger.warning("Failed to initialize Geniffy client: %s", exc)
            return None
    return _client_instance


def space_for(user_id: int) -> Optional[Geniffy]:
    """Return an isolated Geniffy client bound to the user's memory space, or None if unconfigured."""
    client = _get_client()
    if client is None:
        return None
    return client.space(space_name_for(user_id))


def _record_log(
    db: Session,
    user_id: int,
    operation: str,
    topic: str,
    summary: str,
    status: str,
    geniffy_record_id: str = "",
    error_message: str = "",
    response_preview: str = "",
) -> MemoryActivityLog:
    entry = MemoryActivityLog(
        user_id=user_id,
        geniffy_space=space_name_for(user_id),
        operation=operation,
        topic=topic,
        summary=summary[:1000],
        status=status,
        geniffy_record_id=geniffy_record_id,
        error_message=error_message[:1000],
        response_preview=response_preview[:1500],
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry


def _format_geniffy_error(exc: GeniffyError) -> tuple[str, Optional[str]]:
    req_id = getattr(exc, "request_id", None)
    status_code = getattr(exc, "status", None)
    parts = [f"Geniffy API error ({type(exc).__name__}"]
    if status_code:
        parts[0] += f" {status_code}"
    parts[0] += f"): {exc.message if hasattr(exc, 'message') else exc}"
    if req_id:
        parts.append(f"X-Request-ID={req_id}")
    return " | ".join(parts), req_id


def remember(
    db: Session,
    user_id: int,
    information: str,
    topic: str = "general",
    labels: Optional[Dict[str, str]] = None,
    wait_for_learn: bool = False,
    as_user_message: bool = False,
) -> Dict[str, Any]:
    """Save user-provided information into the user's isolated Geniffy space via mem.memories.add()."""
    space_id = space_name_for(user_id)
    mem = space_for(user_id)
    if mem is None:
        msg = "GENIFFY_API_KEY is not configured or is a placeholder. Memory was NOT saved to Geniffy cloud."
        log = _record_log(
            db,
            user_id=user_id,
            operation="remember",
            topic=topic,
            summary=information,
            status="unconfigured",
            error_message=msg,
        )
        return {
            "saved": False,
            "status": "unconfigured",
            "space": space_id,
            "error": msg,
            "log_id": log.id,
        }

    try:
        merged_labels = {"app": "talentorbit", "topic": topic[:64]}
        if labels:
            merged_labels.update({str(k)[:32]: str(v)[:64] for k, v in labels.items()})
        if as_user_message:
            source = mem.memories.add(
                messages=[{"role": "user", "content": information}],
                title=f"TalentOrbit: {topic}",
                labels=merged_labels,
            )
        else:
            source = mem.memories.add(
                information,
                title=f"TalentOrbit: {topic}",
                labels=merged_labels,
            )
        if wait_for_learn:
            try:
                source = mem.sources.wait(source.id, timeout=12.0)
            except Exception:
                pass
        log = _record_log(
            db,
            user_id=user_id,
            operation="remember",
            topic=topic,
            summary=information,
            status="synced",
            geniffy_record_id=str(source.id),
            response_preview=f"Source {source.id} ({source.status})",
        )
        return {
            "saved": True,
            "status": "synced",
            "space": space_id,
            "source_id": source.id,
            "source_status": source.status,
            "log_id": log.id,
        }
    except (AuthenticationError, APIConnectionError, GeniffyError) as exc:
        err, req_id = _format_geniffy_error(exc)
        logger.error("Geniffy remember() failed for user=%s space=%s: %s", user_id, space_id, err)
        log = _record_log(
            db,
            user_id=user_id,
            operation="remember",
            topic=topic,
            summary=information,
            status="failed",
            error_message=err,
        )
        return {
            "saved": False,
            "status": "failed",
            "space": space_id,
            "error": err,
            "request_id": req_id,
            "log_id": log.id,
        }
    except Exception as exc:
        err = f"Unexpected Geniffy error: {exc}"
        logger.exception("Unexpected error in remember()")
        log = _record_log(
            db,
            user_id=user_id,
            operation="remember",
            topic=topic,
            summary=information,
            status="failed",
            error_message=err,
        )
        return {
            "saved": False,
            "status": "failed",
            "space": space_id,
            "error": err,
            "log_id": log.id,
        }


def recall(
    db: Session,
    user_id: int,
    topic: str,
    mode: str = "context",
    log_call: bool = True,
) -> Dict[str, Any]:
    """Retrieve memories from the user's isolated Geniffy space using context(), briefing(), ask(), or search_full()."""
    space_id = space_name_for(user_id)
    mem = space_for(user_id)
    if mem is None:
        msg = "GENIFFY_API_KEY is not configured. Cannot retrieve live Geniffy cloud memories."
        if log_call:
            _record_log(db, user_id, f"recall:{mode}", topic, f"Attempted recall for '{topic}'", "unconfigured", error_message=msg)
        return {"retrieved": False, "status": "unconfigured", "space": space_id, "content": "", "items": [], "error": msg}

    try:
        content = ""
        items: List[Dict[str, Any]] = []
        if mode == "briefing":
            full = mem.briefing_full(cue=topic, budget_chars=3000)
            content = str(full.get("briefing") or "")
            items = [
                {"id": m.get("id"), "text": m.get("text"), "kind": m.get("kind")}
                for m in (full.get("memories") or [])
                if isinstance(m, dict)
            ]
        elif mode == "ask":
            ans = mem.ask(topic)
            content = str(ans)
            items = [{"id": m.id, "text": m.text, "kind": m.kind, "status": m.status} for m in ans.memories]
        elif mode == "search":
            res = mem.search_full(topic, limit=8)
            mem_list = res.get("memories") or []
            saved_list = res.get("saved") or []
            items = [{"id": m.id, "text": m.text, "kind": m.kind, "status": m.status} for m in mem_list]
            for sv in saved_list:
                if isinstance(sv, dict) and sv.get("text"):
                    items.append({"id": None, "text": sv["text"], "kind": "saved_note", "status": sv.get("status", "saved")})
            content = "\n".join(f"- {i['text']}" for i in items)
        else:
            full = mem.context_full(topic, limit=12, with_sources=True)
            content = str(full.get("context") or "")
            items = [
                {"id": m.get("id"), "text": m.get("text"), "kind": m.get("kind")}
                for m in (full.get("memories") or [])
                if isinstance(m, dict)
            ]

        if log_call:
            _record_log(
                db,
                user_id=user_id,
                operation=f"recall:{mode}",
                topic=topic,
                summary=f"Recalled memory for '{topic}' ({len(items)} item(s))",
                status="synced",
                response_preview=content[:1200],
            )
        return {
            "retrieved": True,
            "status": "synced",
            "space": space_id,
            "mode": mode,
            "content": content or ("Nothing is known about this user yet." if mode == "briefing" else ""),
            "items": items,
        }
    except (AuthenticationError, APIConnectionError, GeniffyError) as exc:
        err, req_id = _format_geniffy_error(exc)
        logger.error("Geniffy recall(%s) failed for user=%s space=%s: %s", mode, user_id, space_id, err)
        if log_call:
            _record_log(db, user_id, f"recall:{mode}", topic, f"Recall failed for '{topic}'", "failed", error_message=err)
        return {"retrieved": False, "status": "failed", "space": space_id, "content": "", "items": [], "error": err, "request_id": req_id}
    except Exception as exc:
        err = f"Unexpected Geniffy error: {exc}"
        if log_call:
            _record_log(db, user_id, f"recall:{mode}", topic, f"Recall failed for '{topic}'", "failed", error_message=err)
        return {"retrieved": False, "status": "failed", "space": space_id, "content": "", "items": [], "error": err}


def correct_memory(
    db: Session,
    user_id: int,
    new_information: str,
    memory_id: Optional[str] = None,
    old_information: Optional[str] = None,
) -> Dict[str, Any]:
    """Correct an existing Geniffy memory (mem.memories.correct if memory_id known, else superseding update)."""
    space_id = space_name_for(user_id)
    mem = space_for(user_id)
    if mem is None:
        msg = "GENIFFY_API_KEY is not configured. Correction was NOT sent to Geniffy."
        log = _record_log(db, user_id, "correct", "correction", new_information, "unconfigured", error_message=msg)
        return {"corrected": False, "status": "unconfigured", "space": space_id, "error": msg, "log_id": log.id}

    try:
        if memory_id and str(memory_id).isdigit():
            res = mem.memories.correct(int(memory_id), new_information)
            log = _record_log(
                db,
                user_id=user_id,
                operation="correct",
                topic="correction",
                summary=f"Corrected memory #{memory_id}: {new_information}",
                status="synced",
                geniffy_record_id=str(memory_id),
                response_preview=str(res)[:1000],
            )
            return {"corrected": True, "status": "synced", "space": space_id, "result": res, "log_id": log.id}

        # When no specific integer memory_id was passed, record explicit superseding correction note
        text = (
            f"Correction superseding '{old_information}': {new_information}"
            if old_information
            else f"Updated fact: {new_information}"
        )
        source = mem.memories.add(text, title="TalentOrbit: Correction", labels={"app": "talentorbit", "topic": "correction"})
        log = _record_log(
            db,
            user_id=user_id,
            operation="correct",
            topic="correction",
            summary=text,
            status="synced",
            geniffy_record_id=str(source.id),
            response_preview=f"Superseding source {source.id} ({source.status})",
        )
        return {"corrected": True, "status": "synced", "space": space_id, "source_id": source.id, "log_id": log.id}
    except (AuthenticationError, APIConnectionError, GeniffyError) as exc:
        err, req_id = _format_geniffy_error(exc)
        logger.error("Geniffy correct_memory() failed for user=%s space=%s: %s", user_id, space_id, err)
        log = _record_log(db, user_id, "correct", "correction", new_information, "failed", error_message=err)
        return {"corrected": False, "status": "failed", "space": space_id, "error": err, "request_id": req_id, "log_id": log.id}


def forget(
    db: Session,
    user_id: int,
    information: Optional[str] = None,
    memory_id: Optional[str] = None,
    erase_all: bool = False,
) -> Dict[str, Any]:
    """Erase a specific memory (mem.memories.delete) or wipe the entire user space (client.forget_space)."""
    space_id = space_name_for(user_id)
    client = _get_client()
    mem = space_for(user_id)

    if client is None or mem is None:
        msg = "GENIFFY_API_KEY is not configured. Could not execute Geniffy erasure."
        log = _record_log(
            db,
            user_id=user_id,
            operation="forget_all" if erase_all else "forget",
            topic="privacy_erasure",
            summary=information or f"Erase memory_id={memory_id} (erase_all={erase_all})",
            status="unconfigured",
            error_message=msg,
        )
        return {"forgotten": False, "status": "unconfigured", "space": space_id, "error": msg, "log_id": log.id}

    try:
        if erase_all:
            res = client.forget_space(space_id)
            log = _record_log(
                db,
                user_id=user_id,
                operation="forget_space",
                topic="privacy_erasure",
                summary=f"Erased entire Geniffy memory space '{space_id}'.",
                status="synced",
                response_preview=str(res)[:1000],
            )
            return {"forgotten": True, "status": "synced", "space": space_id, "erased_space": True, "log_id": log.id}

        if memory_id and str(memory_id).isdigit():
            mem.memories.delete(int(memory_id))
            log = _record_log(
                db,
                user_id=user_id,
                operation="forget",
                topic="privacy_erasure",
                summary=f"Deleted Geniffy memory #{memory_id}.",
                status="synced",
                geniffy_record_id=str(memory_id),
            )
            return {"forgotten": True, "status": "synced", "space": space_id, "deleted_memory_id": memory_id, "log_id": log.id}

        if information:
            # Search matching memories in Geniffy and delete matching entries
            matches = mem.search(information, limit=5)
            deleted_ids = []
            for m in matches:
                mem.memories.delete(m.id)
                deleted_ids.append(m.id)
            log = _record_log(
                db,
                user_id=user_id,
                operation="forget",
                topic="privacy_erasure",
                summary=f"Forgot memories matching '{information}' (deleted {len(deleted_ids)} memory item(s)).",
                status="synced",
                response_preview=f"Deleted memory IDs: {deleted_ids}",
            )
            return {"forgotten": True, "status": "synced", "space": space_id, "deleted_ids": deleted_ids, "log_id": log.id}

        return {"forgotten": False, "status": "failed", "space": space_id, "error": "Provide information, memory_id, or erase_all=true."}
    except (AuthenticationError, APIConnectionError, GeniffyError) as exc:
        err, req_id = _format_geniffy_error(exc)
        logger.error("Geniffy forget() failed for user=%s space=%s: %s", user_id, space_id, err)
        log = _record_log(
            db,
            user_id=user_id,
            operation="forget_space" if erase_all else "forget",
            topic="privacy_erasure",
            summary=information or "Erasure attempt",
            status="failed",
            error_message=err,
        )
        return {"forgotten": False, "status": "failed", "space": space_id, "error": err, "request_id": req_id, "log_id": log.id}


def get_memory_overview(db: Session, user_id: int) -> Dict[str, Any]:
    """Return Geniffy live space memories + local PostgreSQL summary + MemoryActivityLog for judge inspection."""
    space_id = space_name_for(user_id)
    configured = is_geniffy_configured()
    mem = space_for(user_id)

    live_memories: List[Dict[str, Any]] = []
    live_briefing = ""
    geniffy_status = "unconfigured"
    geniffy_error = ""

    if mem is not None:
        try:
            page = mem.memories.list(limit=30)
            live_memories = [
                {
                    "id": m.id,
                    "text": m.text,
                    "kind": m.kind,
                    "status": m.status,
                    "learned_at": m.learned_at,
                    "source_title": m.source.title if m.source else "",
                }
                for m in page.memories
            ]
            live_briefing = mem.briefing(cue="career goals skills gaps preferences", budget_chars=2500)
            geniffy_status = "connected"
        except GeniffyError as exc:
            err, _ = _format_geniffy_error(exc)
            logger.error("Geniffy get_memory_overview() failed for user=%s space=%s: %s", user_id, space_id, err)
            geniffy_status = "error"
            geniffy_error = err
        except Exception as exc:
            geniffy_status = "error"
            geniffy_error = str(exc)

    # Structured PostgreSQL state (clearly labeled as local structured records)
    user = db.query(User).filter(User.id == user_id).first()
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    resumes = db.query(Resume).filter(Resume.user_id == user_id).all()
    gaps = (
        db.query(SkillGapAnalysis)
        .filter(SkillGapAnalysis.user_id == user_id)
        .order_by(SkillGapAnalysis.updated_at.desc())
        .first()
    )

    structured_facts: List[Dict[str, str]] = []
    if user and profile:
        structured_facts.append({"category": "Identity", "text": f"{user.full_name} ({user.role.replace('_', ' ')}) — {profile.location or 'Location unset'}"})
        if profile.target_role:
            structured_facts.append({"category": "Career Goal", "text": f"Target role: {profile.target_role} (work mode: {profile.work_mode_preference or 'Any'})"})
        if profile.company_name:
            structured_facts.append({"category": "Organization", "text": f"{profile.company_name} ({profile.industry or 'Tech'}) · Budget/Comp: {profile.budget_preference or 'Standard'}"})
        if profile.technical_skills:
            structured_facts.append({"category": "Skills / Stack", "text": f"Technical stack: {', '.join(profile.technical_skills)}"})
        if profile.preferred_locations:
            structured_facts.append({"category": "Preferences", "text": f"Preferred locations: {', '.join(profile.preferred_locations)}"})
        if profile.university or profile.degree:
            structured_facts.append({"category": "Education", "text": f"{profile.degree} at {profile.university} ({profile.graduation_year})"})
        if profile.hourly_rate:
            structured_facts.append({"category": "Freelance", "text": f"Hourly rate ${profile.hourly_rate}/hr · {profile.availability}"})
    for r in resumes[:2]:
        structured_facts.append({"category": "Resume", "text": f"Saved resume '{r.title}' ({r.ats_score}% ATS score)"})
    if gaps:
        structured_facts.append(
            {
                "category": "Skill Gaps",
                "text": f"Role '{gaps.target_role}': {gaps.readiness_score}% ready. Missing: {', '.join(gaps.missing_skills or []) or 'None'}",
            }
        )

    logs = (
        db.query(MemoryActivityLog)
        .filter(MemoryActivityLog.user_id == user_id)
        .order_by(MemoryActivityLog.created_at.desc())
        .limit(40)
        .all()
    )

    postgres_snapshot = {
        "role": user.role if user else "",
        "target_role": profile.target_role if profile else "",
        "technical_skills": (profile.technical_skills or []) if profile else [],
        "preferred_locations": (profile.preferred_locations or []) if profile else [],
        "saved_resumes_count": len(resumes),
        "latest_skill_gap": {
            "target_role": gaps.target_role,
            "missing_skills": gaps.missing_skills or [],
            "completed_skills": gaps.completed_skills or [],
            "readiness_score": gaps.readiness_score,
        }
        if gaps
        else None,
    }

    return {
        "geniffy_configured": configured,
        "geniffy_status": geniffy_status,
        "geniffy_error": geniffy_error,
        "geniffy_space": space_id,
        "live_briefing": live_briefing,
        "live_memories": live_memories,
        "structured_facts": structured_facts,
        "postgres_snapshot": postgres_snapshot,
        "activity_logs": logs,
    }
