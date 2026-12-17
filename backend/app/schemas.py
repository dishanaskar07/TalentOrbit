from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, EmailStr, Field

UserRole = Literal["student", "job_seeker", "freelancer", "client", "employer"]


# ---------- Auth ----------
class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    full_name: str = Field(min_length=2, max_length=255)
    role: UserRole = "student"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_demo: bool = False
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Profile ----------
class ProfileUpdate(BaseModel):
    headline: Optional[str] = None
    bio: Optional[str] = None
    location: Optional[str] = None
    phone: Optional[str] = None
    university: Optional[str] = None
    degree: Optional[str] = None
    graduation_year: Optional[str] = None
    experience_years: Optional[float] = None
    current_role: Optional[str] = None
    target_role: Optional[str] = None
    preferred_roles: Optional[List[str]] = None
    preferred_locations: Optional[List[str]] = None
    work_mode_preference: Optional[str] = None
    technical_skills: Optional[List[str]] = None
    soft_skills: Optional[List[str]] = None
    certifications: Optional[List[str]] = None
    achievements: Optional[List[str]] = None
    portfolio_url: Optional[str] = None
    github_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    portfolio_projects: Optional[List[Dict[str, Any]]] = None
    hourly_rate: Optional[float] = None
    availability: Optional[str] = None
    preferred_categories: Optional[List[str]] = None
    company_name: Optional[str] = None
    company_website: Optional[str] = None
    company_size: Optional[str] = None
    industry: Optional[str] = None
    budget_preference: Optional[str] = None
    is_discoverable: Optional[bool] = None


class ProfileOut(BaseModel):
    id: int
    user_id: int
    headline: str = ""
    bio: str = ""
    location: str = ""
    phone: str = ""
    university: str = ""
    degree: str = ""
    graduation_year: str = ""
    experience_years: float = 0.0
    current_role: str = ""
    target_role: str = ""
    preferred_roles: List[str] = []
    preferred_locations: List[str] = []
    work_mode_preference: str = "Any"
    technical_skills: List[str] = []
    soft_skills: List[str] = []
    certifications: List[str] = []
    achievements: List[str] = []
    portfolio_url: str = ""
    github_url: str = ""
    linkedin_url: str = ""
    portfolio_projects: List[Dict[str, Any]] = []
    hourly_rate: float = 0.0
    availability: str = "Available"
    preferred_categories: List[str] = []
    company_name: str = ""
    company_website: str = ""
    company_size: str = ""
    industry: str = ""
    budget_preference: str = ""
    is_discoverable: bool = False

    model_config = {"from_attributes": True}


# ---------- Resume ----------
class ResumePayload(BaseModel):
    title: str = "My AI Resume"
    template_id: Literal["executive_navy", "modern_linear", "ats_classic"] = "executive_navy"
    full_name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    career_objective: str = ""
    education: List[Dict[str, Any]] = []
    technical_skills: List[str] = []
    soft_skills: List[str] = []
    projects: List[Dict[str, Any]] = []
    certifications: List[str] = []
    work_experience: List[Dict[str, Any]] = []
    internships: List[Dict[str, Any]] = []
    achievements: List[str] = []
    is_primary: bool = True


class ResumeEnhanceRequest(BaseModel):
    resume_id: Optional[int] = None
    target_role: str = ""
    career_objective: str = ""
    technical_skills: List[str] = []
    projects: List[Dict[str, Any]] = []
    work_experience: List[Dict[str, Any]] = []
    internships: List[Dict[str, Any]] = []


# ---------- Jobs & Applications ----------
class JobSearchRequest(BaseModel):
    query: str = ""
    location: str = ""
    job_type: str = "all"  # all, job, internship
    work_mode: str = "all"  # all, Remote, Hybrid, On-site
    include_live_sources: bool = True


class SaveOpportunityRequest(BaseModel):
    job_id: int
    match_score: float = 0.0
    match_explanation: Dict[str, Any] = {}


class ApplicationCreate(BaseModel):
    job_id: Optional[int] = None
    target_title: str
    target_company: str
    source_platform: str = "TalentOrbit"
    apply_url: str = ""
    status: Literal["saved", "applied", "interviewing", "offer", "rejected"] = "applied"
    notes: str = ""
    match_score: float = 0.0


class ApplicationStatusUpdate(BaseModel):
    status: Literal["saved", "applied", "interviewing", "offer", "rejected"]
    notes: Optional[str] = None


# ---------- Freelancer Marketplace ----------
class FreelancerProjectCreate(BaseModel):
    title: str
    description: str
    category: str = "Full-Stack & AI"
    required_skills: List[str] = []
    budget_min: float = 500.0
    budget_max: float = 3000.0
    budget_type: Literal["fixed", "hourly"] = "fixed"
    duration: str = "4 weeks"
    experience_level: str = "Intermediate"
    work_mode: str = "Remote"


class ProposalCreate(BaseModel):
    cover_letter: str
    proposed_rate: float = 0.0
    estimated_duration: str = "4 weeks"


class InviteFreelancerRequest(BaseModel):
    freelancer_id: int
    project_id: int
    message: str = ""


# ---------- Employer Talent Finder ----------
class HiringRequirementCreate(BaseModel):
    company_name: str
    title: str
    description: str
    required_qualifications: List[str] = []
    required_skills: List[str] = []
    preferred_skills: List[str] = []
    experience_level: str = "Entry / Mid"
    min_experience_years: float = 0.0
    location: str = "Remote / Hybrid"
    work_mode: str = "Hybrid"
    salary_range: str = ""


class SaveCandidateRequest(BaseModel):
    candidate_user_id: int
    requirement_id: Optional[int] = None
    stage: Literal["saved", "shortlisted", "interview", "offer", "hired", "archived"] = "saved"
    notes: str = ""
    match_score: float = 0.0
    match_explanation: Dict[str, Any] = {}


class CandidateStageUpdate(BaseModel):
    stage: Literal["saved", "shortlisted", "interview", "offer", "hired", "archived"]
    notes: Optional[str] = None


# ---------- Skill Gap Analyzer ----------
class SkillGapRequest(BaseModel):
    target_role: str
    current_skills: Optional[List[str]] = None
    job_description: Optional[str] = None


class SkillProgressUpdate(BaseModel):
    skill: str
    completed: bool = True


# ---------- Geniffy Memory ----------
class RememberRequest(BaseModel):
    information: str = Field(min_length=2)
    topic: str = "user_note"


class RecallRequest(BaseModel):
    topic: str = Field(min_length=1)
    mode: Literal["context", "briefing", "ask", "search"] = "context"


class CorrectMemoryRequest(BaseModel):
    memory_id: Optional[str] = None
    old_information: Optional[str] = None
    new_information: str = Field(min_length=2)


class ForgetRequest(BaseModel):
    information: Optional[str] = None
    memory_id: Optional[str] = None
    erase_all: bool = False
