from datetime import datetime, timezone
from typing import Any, Dict, List
from urllib.parse import quote_plus

import httpx
from sqlalchemy.orm import Session

from app.ai.llm_service import extract_skills_from_text, generate_search_queries_for_profile
from app.config import get_settings
from app.matching.engine import compute_candidate_job_match
from app.models import JobListing

settings = get_settings()


def build_platform_search_links(queries: List[str], location: str = "", job_type: str = "all") -> List[Dict[str, str]]:
    """Build legitimate direct search URLs for supported job portals without scraping or auth bypass."""
    q = quote_plus(queries[0] if queries else "Software Intern")
    loc = quote_plus(location or "")
    slug = (queries[0] if queries else "software-intern").lower().replace(" ", "-")

    links = [
        {
            "platform": "LinkedIn",
            "label": f"Search '{queries[0]}' on LinkedIn",
            "url": f"https://www.linkedin.com/jobs/search/?keywords={q}&location={loc}",
        },
        {
            "platform": "Internshala",
            "label": f"Explore '{queries[0]}' on Internshala",
            "url": f"https://internshala.com/internships/{quote_plus(slug)}-internship/",
        },
        {
            "platform": "Naukri",
            "label": f"Search '{queries[0]}' on Naukri",
            "url": f"https://www.naukri.com/{quote_plus(slug)}-jobs",
        },
        {
            "platform": "Indeed",
            "label": f"Search '{queries[0]}' on Indeed",
            "url": f"https://www.indeed.com/jobs?q={q}&l={loc}",
        },
        {
            "platform": "Wellfound",
            "label": f"Browse Startup Roles on Wellfound",
            "url": f"https://wellfound.com/jobs",
        },
    ]
    if job_type == "internship":
        links[0]["url"] += "&f_E=1"
    return links


async def fetch_live_public_jobs(query: str, limit: int = 8) -> List[Dict[str, Any]]:
    """Fetch live opportunities from permitted public JSON APIs (Remotive & Arbeitnow, plus optional Adzuna/JSearch)."""
    live_jobs: List[Dict[str, Any]] = []

    # 1. Remotive public remote jobs API (no API key required)
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(
                "https://remotive.com/api/remote-jobs",
                params={"search": query, "limit": limit},
            )
            if resp.status_code == 200:
                for item in resp.json().get("jobs", [])[:limit]:
                    desc = (item.get("description") or "")[:1500]
                    tags = item.get("tags") or []
                    skills = list(dict.fromkeys([str(t) for t in tags[:8]] + extract_skills_from_text(desc)))[:10]
                    title = item.get("title") or "Remote Opportunity"
                    live_jobs.append(
                        {
                            "id": None,
                            "external_id": f"remotive_{item.get('id')}",
                            "title": title,
                            "company": item.get("company_name") or "Remote Company",
                            "location": item.get("candidate_required_location") or "Worldwide Remote",
                            "work_mode": "Remote",
                            "job_type": "internship" if "intern" in title.lower() else "job",
                            "description": desc,
                            "required_skills": skills,
                            "experience_required": "Entry / Mid" if "junior" in title.lower() or "intern" in title.lower() else "1-3+ years",
                            "min_experience_years": 0.0 if "intern" in title.lower() else 1.0,
                            "education_required": "Relevant degree or portfolio",
                            "salary_or_stipend": item.get("salary") or "Competitive",
                            "source_platform": "Remotive (Live API)",
                            "apply_url": item.get("url") or "https://remotive.com",
                            "posted_at": (item.get("publication_date") or "")[:10],
                            "is_demo": False,
                        }
                    )
    except Exception:
        pass

    # 2. Optional RapidAPI JSearch (aggregates LinkedIn, Indeed, Glassdoor legitimately when key is set)
    if settings.RAPIDAPI_JSEARCH_KEY and not settings.RAPIDAPI_JSEARCH_KEY.startswith("your_"):
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.get(
                    "https://jsearch.p.rapidapi.com/search",
                    headers={
                        "X-RapidAPI-Key": settings.RAPIDAPI_JSEARCH_KEY,
                        "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
                    },
                    params={"query": query, "num_pages": "1"},
                )
                if resp.status_code == 200:
                    for item in resp.json().get("data", [])[:limit]:
                        desc = (item.get("job_description") or "")[:1500]
                        title = item.get("job_title") or "Role"
                        live_jobs.append(
                            {
                                "id": None,
                                "external_id": f"jsearch_{item.get('job_id')}",
                                "title": title,
                                "company": item.get("employer_name") or "Employer",
                                "location": f"{item.get('job_city') or ''} {item.get('job_country') or ''}".strip() or "Remote",
                                "work_mode": "Remote" if item.get("job_is_remote") else "On-site / Hybrid",
                                "job_type": "internship" if "intern" in title.lower() else "job",
                                "description": desc,
                                "required_skills": extract_skills_from_text(desc)[:10],
                                "experience_required": "As listed",
                                "min_experience_years": 0.0 if "intern" in title.lower() else 1.0,
                                "education_required": "As listed",
                                "salary_or_stipend": "",
                                "source_platform": item.get("job_publisher") or "JSearch (Live API)",
                                "apply_url": item.get("job_apply_link") or "",
                                "posted_at": (item.get("job_posted_at_datetime_utc") or "")[:10],
                                "is_demo": False,
                            }
                        )
        except Exception:
            pass

    return live_jobs


async def discover_and_rank_opportunities(
    db: Session,
    candidate_profile: Dict[str, Any],
    query: str = "",
    location: str = "",
    job_type: str = "all",
    work_mode: str = "all",
    include_live_sources: bool = True,
    memory_context: str = "",
) -> Dict[str, Any]:
    """Generate queries from profile/resume, combine DB demo listings + permitted live API results, and rank via Central Matching Engine."""
    queries = generate_search_queries_for_profile(candidate_profile, query)
    primary_query = queries[0]

    # Query DB opportunities (curated demo data clearly marked is_demo=True)
    db_query = db.query(JobListing)
    if job_type and job_type != "all":
        db_query = db_query.filter(JobListing.job_type == job_type)
    if work_mode and work_mode != "all":
        db_query = db_query.filter(JobListing.work_mode.ilike(f"%{work_mode}%"))

    db_listings = db_query.all()
    candidates: List[Dict[str, Any]] = []
    for j in db_listings:
        if location and location.lower() not in (j.location or "").lower() and "remote" not in (j.location or "").lower():
            continue
        if query:
            q_low = query.lower()
            haystack = f"{j.title} {j.company} {j.description} {' '.join(j.required_skills or [])}".lower()
            if not any(tok in haystack for tok in q_low.split()):
                continue
        candidates.append(
            {
                "id": j.id,
                "external_id": j.external_id,
                "title": j.title,
                "company": j.company,
                "location": j.location,
                "work_mode": j.work_mode,
                "job_type": j.job_type,
                "description": j.description,
                "required_skills": j.required_skills or [],
                "experience_required": j.experience_required,
                "min_experience_years": j.min_experience_years,
                "education_required": j.education_required,
                "salary_or_stipend": j.salary_or_stipend,
                "source_platform": j.source_platform,
                "apply_url": j.apply_url,
                "posted_at": j.posted_at,
                "is_demo": j.is_demo,
            }
        )

    live_count = 0
    if include_live_sources:
        live_results = await fetch_live_public_jobs(primary_query, limit=6)
        for item in live_results:
            if job_type != "all" and item["job_type"] != job_type:
                continue
            if work_mode != "all" and work_mode.lower() not in item["work_mode"].lower():
                continue
            candidates.append(item)
            live_count += 1

    ranked = []
    for job in candidates:
        match = compute_candidate_job_match(candidate_profile, job, memory_context=memory_context)
        ranked.append({**job, **match})

    ranked.sort(key=lambda x: x["match_score"], reverse=True)

    return {
        "generated_queries": queries,
        "live_results_count": live_count,
        "demo_results_count": sum(1 for r in ranked if r.get("is_demo")),
        "platform_search_links": build_platform_search_links(queries, location, job_type),
        "opportunities": ranked,
        "checked_at": datetime.now(timezone.utc).isoformat(),
    }
