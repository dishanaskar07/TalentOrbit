import re
from typing import Any, Dict, List, Optional, Tuple

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SKILL_ALIASES: Dict[str, str] = {
    "js": "javascript",
    "ts": "typescript",
    "py": "python",
    "reactjs": "react",
    "react.js": "react",
    "nextjs": "next.js",
    "nodejs": "node.js",
    "node": "node.js",
    "postgres": "postgresql",
    "psql": "postgresql",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "ml": "machine learning",
    "dl": "deep learning",
    "nlp": "natural language processing",
    "cv": "computer vision",
    "tf": "tensorflow",
    "k8s": "kubernetes",
    "tailwind": "tailwind css",
    "tailwindcss": "tailwind css",
    "fastapi": "fastapi",
    "rest": "rest api",
    "rest apis": "rest api",
    "restful": "rest api",
    "sql server": "sql",
    "powerbi": "power bi",
    "gen ai": "generative ai",
    "llms": "llm",
    "large language models": "llm",
}


def normalize_skill(skill: str) -> str:
    cleaned = re.sub(r"\s+", " ", skill.strip().lower())
    return SKILL_ALIASES.get(cleaned, cleaned)


def _normalize_skill_set(skills: Optional[List[str]]) -> Dict[str, str]:
    """Return mapping of normalized_skill -> original_display_skill."""
    mapping: Dict[str, str] = {}
    for s in skills or []:
        if not isinstance(s, str) or not s.strip():
            continue
        norm = normalize_skill(s)
        if norm not in mapping:
            mapping[norm] = s.strip()
    return mapping


def _compute_semantic_similarity(text_a: str, text_b: str) -> float:
    """Compute TF-IDF cosine similarity (0.0 - 1.0) between two profile/opportunity texts."""
    a = (text_a or "").strip()
    b = (text_b or "").strip()
    if not a or not b:
        return 0.0
    try:
        vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
        matrix = vectorizer.fit_transform([a, b])
        sim = float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])
        return max(0.0, min(1.0, sim))
    except Exception:
        tokens_a = set(re.findall(r"[a-z0-9\+\#\.]+", a.lower()))
        tokens_b = set(re.findall(r"[a-z0-9\+\#\.]+", b.lower()))
        if not tokens_a or not tokens_b:
            return 0.0
        return len(tokens_a & tokens_b) / len(tokens_a | tokens_b)


def _compute_experience_score(candidate_years: float, min_years: float, exp_label: str = "") -> Tuple[float, str]:
    label_lower = (exp_label or "").lower()
    inferred_min = min_years
    if inferred_min <= 0:
        if "senior" in label_lower or "5+" in label_lower:
            inferred_min = 4.0
        elif "mid" in label_lower or "intermediate" in label_lower or "2-" in label_lower:
            inferred_min = 1.5
        elif "intern" in label_lower or "fresher" in label_lower or "entry" in label_lower:
            inferred_min = 0.0

    if inferred_min <= 0:
        return 1.0, "Open to entry-level / freshers; candidate experience fits."
    if candidate_years >= inferred_min:
        return 1.0, f"Experience ({candidate_years:.1f} yrs) meets or exceeds requirement ({inferred_min:.1f}+ yrs)."
    ratio = max(0.25, candidate_years / max(inferred_min, 0.5))
    return ratio, f"Experience ({candidate_years:.1f} yrs) is below target ({inferred_min:.1f}+ yrs)."


def _compute_logistics_score(
    candidate_locations: List[str],
    candidate_work_mode: str,
    target_location: str,
    target_work_mode: str,
) -> Tuple[float, str]:
    t_mode = (target_work_mode or "").lower()
    c_mode = (candidate_work_mode or "any").lower()
    t_loc = (target_location or "").lower()
    c_locs = [loc.lower() for loc in (candidate_locations or []) if loc]

    if "remote" in t_mode or "remote" in t_loc:
        if c_mode in ("any", "remote", "hybrid", ""):
            return 1.0, "Remote work mode aligns with preference."
    if c_mode == "any" or not c_mode:
        mode_score = 0.85
    elif c_mode in t_mode or t_mode in c_mode:
        mode_score = 1.0
    else:
        mode_score = 0.55

    loc_match = any(loc in t_loc or t_loc in loc for loc in c_locs if loc)
    if loc_match:
        return 1.0, f"Location ({target_location}) matches preferred locations."
    return mode_score, f"Work mode ({target_work_mode or 'Standard'}) compatibility scored at {int(mode_score * 100)}%."


def _compute_education_score(
    degree: str,
    certifications: List[str],
    required_education: str = "",
    required_qualifications: Optional[List[str]] = None,
) -> Tuple[float, str]:
    edu_text = f"{degree or ''} {' '.join(certifications or [])}".lower().strip()
    req_text = f"{required_education or ''} {' '.join(required_qualifications or [])}".lower().strip()
    if not req_text:
        return (1.0 if edu_text else 0.7), "Academic profile and credentials evaluated."

    keywords = [w for w in re.findall(r"[a-z]+", req_text) if len(w) > 3]
    if not keywords:
        return 0.85, "Qualifications aligned."

    hits = sum(1 for kw in set(keywords) if kw in edu_text)
    if any(k in edu_text for k in ("b.tech", "b.e", "bachelor", "b.sc", "master", "m.tech", "m.sc", "computer", "engineering", "data", "ai")):
        base = 0.8
    else:
        base = 0.5
    score = min(1.0, base + (0.2 * (hits / max(len(set(keywords)), 1))))
    return score, "Educational background and certifications match qualification criteria."


def compute_candidate_job_match(
    candidate_profile: Dict[str, Any],
    job: Dict[str, Any],
    memory_context: str = "",
) -> Dict[str, Any]:
    """Central AI Matching Engine: Candidate -> Job / Internship."""
    cand_skills_map = _normalize_skill_set(candidate_profile.get("technical_skills", []))
    req_skills_map = _normalize_skill_set(job.get("required_skills", []))

    matched_norm = set(cand_skills_map.keys()) & set(req_skills_map.keys())
    missing_norm = set(req_skills_map.keys()) - set(cand_skills_map.keys())

    matched_skills = [req_skills_map[k] for k in sorted(matched_norm)]
    missing_skills = [req_skills_map[k] for k in sorted(missing_norm)]

    if req_skills_map:
        skill_score = len(matched_norm) / len(req_skills_map)
    else:
        skill_score = 0.7 if cand_skills_map else 0.4

    candidate_text = " ".join(
        [
            candidate_profile.get("headline", ""),
            candidate_profile.get("bio", ""),
            candidate_profile.get("target_role", ""),
            " ".join(candidate_profile.get("preferred_roles", []) or []),
            " ".join(candidate_profile.get("technical_skills", []) or []),
            " ".join(candidate_profile.get("certifications", []) or []),
            candidate_profile.get("resume_text", ""),
            memory_context or "",
        ]
    )
    job_text = " ".join(
        [
            job.get("title", ""),
            job.get("company", ""),
            job.get("description", ""),
            " ".join(job.get("required_skills", []) or []),
            job.get("experience_required", ""),
            job.get("education_required", ""),
        ]
    )
    raw_sim = _compute_semantic_similarity(candidate_text, job_text)
    # Boost semantic curve slightly for sparse short job descriptions while staying strictly proportional
    semantic_score = min(1.0, raw_sim * 1.45 if raw_sim > 0.08 else raw_sim)

    exp_score, exp_note = _compute_experience_score(
        float(candidate_profile.get("experience_years") or 0.0),
        float(job.get("min_experience_years") or 0.0),
        job.get("experience_required", ""),
    )
    edu_score, edu_note = _compute_education_score(
        candidate_profile.get("degree", ""),
        candidate_profile.get("certifications", []) or [],
        job.get("education_required", ""),
    )
    loc_score, loc_note = _compute_logistics_score(
        candidate_profile.get("preferred_locations", []) or [candidate_profile.get("location", "")],
        candidate_profile.get("work_mode_preference", "Any"),
        job.get("location", ""),
        job.get("work_mode", ""),
    )

    total = (
        0.42 * skill_score
        + 0.23 * semantic_score
        + 0.15 * exp_score
        + 0.10 * edu_score
        + 0.10 * loc_score
    )
    match_score = round(max(1.0, min(99.0, total * 100.0)), 1)

    explanations: List[str] = []
    if matched_skills:
        explanations.append(f"Matched {len(matched_skills)}/{max(len(req_skills_map), len(matched_skills))} required skills: {', '.join(matched_skills[:6])}.")
    if missing_skills:
        explanations.append(f"Skill gaps to address: {', '.join(missing_skills[:5])}.")
    explanations.append(f"Semantic profile-to-role relevance: {round(semantic_score * 100)}%.")
    explanations.append(exp_note)
    explanations.append(loc_note)
    if memory_context:
        target_role = (candidate_profile.get("target_role") or "").lower()
        if target_role and target_role in (job.get("title", "") + " " + job.get("description", "")).lower():
            explanations.append("Aligned with your Geniffy-remembered career goals and target role.")

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "breakdown": {
            "skills": round(skill_score * 100, 1),
            "semantic": round(semantic_score * 100, 1),
            "experience": round(exp_score * 100, 1),
            "education": round(edu_score * 100, 1),
            "logistics": round(loc_score * 100, 1),
        },
        "explanation": explanations,
    }


def compute_freelancer_project_match(
    freelancer: Dict[str, Any],
    project: Dict[str, Any],
) -> Dict[str, Any]:
    """Central AI Matching Engine: Freelancer <-> Client Project."""
    fl_skills = _normalize_skill_set(freelancer.get("technical_skills", []))
    proj_skills = _normalize_skill_set(project.get("required_skills", []))

    matched_norm = set(fl_skills.keys()) & set(proj_skills.keys())
    missing_norm = set(proj_skills.keys()) - set(fl_skills.keys())
    matched_skills = [proj_skills[k] for k in sorted(matched_norm)]
    missing_skills = [proj_skills[k] for k in sorted(missing_norm)]

    skill_score = (len(matched_norm) / len(proj_skills)) if proj_skills else 0.7

    portfolio_text = " ".join(
        f"{p.get('title', '')} {p.get('description', '')} {' '.join(p.get('tech_stack', []) or [])}"
        for p in (freelancer.get("portfolio_projects") or [])
        if isinstance(p, dict)
    )
    fl_text = " ".join(
        [
            freelancer.get("headline", ""),
            freelancer.get("bio", ""),
            " ".join(freelancer.get("technical_skills", []) or []),
            " ".join(freelancer.get("preferred_categories", []) or []),
            portfolio_text,
        ]
    )
    proj_text = " ".join(
        [
            project.get("title", ""),
            project.get("description", ""),
            project.get("category", ""),
            " ".join(project.get("required_skills", []) or []),
        ]
    )
    raw_sim = _compute_semantic_similarity(fl_text, proj_text)
    semantic_score = min(1.0, raw_sim * 1.45 if raw_sim > 0.08 else raw_sim)

    exp_score, exp_note = _compute_experience_score(
        float(freelancer.get("experience_years") or 0.0),
        0.0,
        project.get("experience_level", ""),
    )

    # Portfolio & category score
    cat = (project.get("category") or "").lower()
    fl_cats = [c.lower() for c in (freelancer.get("preferred_categories") or [])]
    portfolio_count = len(freelancer.get("portfolio_projects") or [])
    portfolio_score = min(1.0, (0.55 if portfolio_count > 0 else 0.25) + (0.45 if any(cat in c or c in cat for c in fl_cats) else 0.2))

    # Budget & availability compatibility
    hourly_rate = float(freelancer.get("hourly_rate") or 0.0)
    b_min = float(project.get("budget_min") or 0.0)
    b_max = float(project.get("budget_max") or 0.0)
    b_type = (project.get("budget_type") or "fixed").lower()
    avail = (freelancer.get("availability") or "available").lower()

    if b_type == "hourly" and hourly_rate > 0 and b_max > 0:
        if b_min <= hourly_rate <= b_max:
            budget_score = 1.0
            budget_note = f"Hourly rate (${hourly_rate:.0f}/hr) fits project budget (${b_min:.0f}-${b_max:.0f}/hr)."
        elif hourly_rate < b_min:
            budget_score = 0.95
            budget_note = f"Hourly rate (${hourly_rate:.0f}/hr) is within budget ceiling (${b_max:.0f}/hr)."
        else:
            budget_score = max(0.35, b_max / hourly_rate)
            budget_note = f"Hourly rate (${hourly_rate:.0f}/hr) exceeds budget ceiling (${b_max:.0f}/hr)."
    else:
        budget_score = 0.9 if "unavailable" not in avail else 0.45
        budget_note = f"Availability status: {freelancer.get('availability', 'Available')}."

    total = (
        0.38 * skill_score
        + 0.22 * semantic_score
        + 0.15 * portfolio_score
        + 0.13 * exp_score
        + 0.12 * budget_score
    )
    match_score = round(max(1.0, min(99.0, total * 100.0)), 1)

    explanations = []
    if matched_skills:
        explanations.append(f"Strong skill fit on: {', '.join(matched_skills[:6])}.")
    if missing_skills:
        explanations.append(f"Unmatched project skills: {', '.join(missing_skills[:4])}.")
    explanations.append(f"Portfolio & domain similarity: {round(semantic_score * 100)}% ({portfolio_count} portfolio project(s)).")
    explanations.append(exp_note)
    explanations.append(budget_note)

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "breakdown": {
            "skills": round(skill_score * 100, 1),
            "semantic": round(semantic_score * 100, 1),
            "portfolio": round(portfolio_score * 100, 1),
            "experience": round(exp_score * 100, 1),
            "budget_availability": round(budget_score * 100, 1),
        },
        "explanation": explanations,
    }


def compute_employer_candidate_match(
    candidate: Dict[str, Any],
    requirement: Dict[str, Any],
) -> Dict[str, Any]:
    """Central AI Matching Engine: Employer Requirement -> Discoverable Candidate."""
    cand_skills = _normalize_skill_set(candidate.get("technical_skills", []))
    req_skills = _normalize_skill_set(requirement.get("required_skills", []))
    pref_skills = _normalize_skill_set(requirement.get("preferred_skills", []))

    matched_req = set(cand_skills.keys()) & set(req_skills.keys())
    missing_req = set(req_skills.keys()) - set(cand_skills.keys())
    matched_pref = set(cand_skills.keys()) & set(pref_skills.keys())

    req_score = (len(matched_req) / len(req_skills)) if req_skills else 0.75
    pref_bonus = (len(matched_pref) / len(pref_skills)) if pref_skills else 0.5
    skill_score = min(1.0, 0.8 * req_score + 0.2 * pref_bonus)

    matched_skills = [req_skills[k] for k in sorted(matched_req)] + [
        pref_skills[k] for k in sorted(matched_pref - matched_req)
    ]
    missing_skills = [req_skills[k] for k in sorted(missing_req)]

    cand_text = " ".join(
        [
            candidate.get("headline", ""),
            candidate.get("bio", ""),
            candidate.get("degree", ""),
            " ".join(candidate.get("technical_skills", []) or []),
            " ".join(candidate.get("certifications", []) or []),
            candidate.get("resume_text", ""),
        ]
    )
    req_text = " ".join(
        [
            requirement.get("title", ""),
            requirement.get("description", ""),
            " ".join(requirement.get("required_qualifications", []) or []),
            " ".join(requirement.get("required_skills", []) or []),
            " ".join(requirement.get("preferred_skills", []) or []),
        ]
    )
    raw_sim = _compute_semantic_similarity(cand_text, req_text)
    semantic_score = min(1.0, raw_sim * 1.45 if raw_sim > 0.08 else raw_sim)

    exp_score, exp_note = _compute_experience_score(
        float(candidate.get("experience_years") or 0.0),
        float(requirement.get("min_experience_years") or 0.0),
        requirement.get("experience_level", ""),
    )
    edu_score, edu_note = _compute_education_score(
        candidate.get("degree", ""),
        candidate.get("certifications", []) or [],
        required_qualifications=requirement.get("required_qualifications", []) or [],
    )
    loc_score, loc_note = _compute_logistics_score(
        candidate.get("preferred_locations", []) or [candidate.get("location", "")],
        candidate.get("work_mode_preference", "Any"),
        requirement.get("location", ""),
        requirement.get("work_mode", ""),
    )

    total = (
        0.40 * skill_score
        + 0.22 * semantic_score
        + 0.15 * exp_score
        + 0.13 * edu_score
        + 0.10 * loc_score
    )
    match_score = round(max(1.0, min(99.0, total * 100.0)), 1)

    explanations = []
    if matched_skills:
        explanations.append(f"Candidate matches {len(matched_req)}/{max(len(req_skills), 1)} core skills ({', '.join(matched_skills[:6])}).")
    if missing_skills:
        explanations.append(f"Missing required skills: {', '.join(missing_skills[:4])}.")
    explanations.append(f"Semantic qualification & project fit: {round(semantic_score * 100)}%.")
    explanations.append(exp_note)
    explanations.append(edu_note)
    explanations.append(loc_note)

    return {
        "match_score": match_score,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "breakdown": {
            "skills": round(skill_score * 100, 1),
            "semantic": round(semantic_score * 100, 1),
            "experience": round(exp_score * 100, 1),
            "education": round(edu_score * 100, 1),
            "logistics": round(loc_score * 100, 1),
        },
        "explanation": explanations,
    }
