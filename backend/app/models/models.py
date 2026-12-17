from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="student", index=True)
    # Roles: student, job_seeker, freelancer, client, employer
    is_active = Column(Boolean, default=True, nullable=False)
    is_demo = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    saved_opportunities = relationship("SavedOpportunity", back_populates="user", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="user", cascade="all, delete-orphan")
    client_projects = relationship("FreelancerProject", back_populates="client", cascade="all, delete-orphan")
    proposals = relationship("ProjectProposal", back_populates="freelancer", cascade="all, delete-orphan")
    hiring_requirements = relationship("HiringRequirement", back_populates="employer", cascade="all, delete-orphan")
    skill_gap_analyses = relationship("SkillGapAnalysis", back_populates="user", cascade="all, delete-orphan")
    memory_logs = relationship("MemoryActivityLog", back_populates="user", cascade="all, delete-orphan")


class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    headline = Column(String(255), default="")
    bio = Column(Text, default="")
    location = Column(String(255), default="")
    phone = Column(String(64), default="")

    # Academic & Career
    university = Column(String(255), default="")
    degree = Column(String(255), default="")
    graduation_year = Column(String(16), default="")
    experience_years = Column(Float, default=0.0)
    current_role = Column(String(255), default="")
    target_role = Column(String(255), default="")
    preferred_roles = Column(JSON, default=list)
    preferred_locations = Column(JSON, default=list)
    work_mode_preference = Column(String(64), default="Any")

    # Skills & Credentials
    technical_skills = Column(JSON, default=list)
    soft_skills = Column(JSON, default=list)
    certifications = Column(JSON, default=list)
    achievements = Column(JSON, default=list)

    # Freelancer fields
    portfolio_url = Column(String(512), default="")
    github_url = Column(String(512), default="")
    linkedin_url = Column(String(512), default="")
    portfolio_projects = Column(JSON, default=list)
    hourly_rate = Column(Float, default=0.0)
    availability = Column(String(128), default="Available")
    preferred_categories = Column(JSON, default=list)

    # Client / Employer fields
    company_name = Column(String(255), default="")
    company_website = Column(String(512), default="")
    company_size = Column(String(64), default="")
    industry = Column(String(128), default="")
    budget_preference = Column(String(128), default="")

    # Privacy consent: employers can ONLY search candidates who opted into discoverability
    is_discoverable = Column(Boolean, default=False, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="profile")


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False, default="My AI Resume")
    template_id = Column(String(64), nullable=False, default="executive_navy")
    full_name = Column(String(255), default="")
    email = Column(String(255), default="")
    phone = Column(String(64), default="")
    location = Column(String(255), default="")
    career_objective = Column(Text, default="")
    education = Column(JSON, default=list)
    technical_skills = Column(JSON, default=list)
    soft_skills = Column(JSON, default=list)
    projects = Column(JSON, default=list)
    certifications = Column(JSON, default=list)
    work_experience = Column(JSON, default=list)
    internships = Column(JSON, default=list)
    achievements = Column(JSON, default=list)
    raw_extracted_text = Column(Text, default="")
    ats_score = Column(Float, default=0.0)
    ai_feedback = Column(JSON, default=dict)
    is_primary = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="resumes")


class JobListing(Base):
    __tablename__ = "job_listings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, index=True)
    company = Column(String(255), nullable=False)
    location = Column(String(255), default="Remote")
    work_mode = Column(String(64), default="Remote")
    job_type = Column(String(64), default="job")  # job or internship
    description = Column(Text, nullable=False)
    required_skills = Column(JSON, default=list)
    experience_required = Column(String(128), default="0-2 years")
    min_experience_years = Column(Float, default=0.0)
    education_required = Column(String(255), default="Bachelor's in CS or related")
    salary_or_stipend = Column(String(128), default="")
    source_platform = Column(String(128), default="TalentOrbit Demo")
    apply_url = Column(String(1024), default="")
    posted_at = Column(String(64), default="")
    is_demo = Column(Boolean, default=True, nullable=False)
    external_id = Column(String(255), default="", index=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)


class SavedOpportunity(Base):
    __tablename__ = "saved_opportunities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("job_listings.id", ondelete="CASCADE"), nullable=False)
    match_score = Column(Float, default=0.0)
    match_explanation = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="saved_opportunities")
    job = relationship("JobListing")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    job_id = Column(Integer, ForeignKey("job_listings.id", ondelete="SET NULL"), nullable=True)
    target_title = Column(String(255), nullable=False)
    target_company = Column(String(255), nullable=False)
    source_platform = Column(String(128), default="")
    apply_url = Column(String(1024), default="")
    status = Column(String(64), default="applied", nullable=False)
    notes = Column(Text, default="")
    match_score = Column(Float, default=0.0)
    applied_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="applications")
    job = relationship("JobListing")


class FreelancerProject(Base):
    __tablename__ = "freelancer_projects"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(128), default="Full-Stack & AI")
    required_skills = Column(JSON, default=list)
    budget_min = Column(Float, default=500.0)
    budget_max = Column(Float, default=3000.0)
    budget_type = Column(String(32), default="fixed")  # fixed or hourly
    duration = Column(String(128), default="4 weeks")
    experience_level = Column(String(64), default="Intermediate")
    work_mode = Column(String(64), default="Remote")
    status = Column(String(64), default="open")
    is_demo = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    client = relationship("User", back_populates="client_projects")
    proposals = relationship("ProjectProposal", back_populates="project", cascade="all, delete-orphan")


class ProjectProposal(Base):
    __tablename__ = "project_proposals"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("freelancer_projects.id", ondelete="CASCADE"), nullable=False, index=True)
    freelancer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    cover_letter = Column(Text, default="")
    proposed_rate = Column(Float, default=0.0)
    estimated_duration = Column(String(128), default="4 weeks")
    status = Column(String(64), default="pending")  # pending, shortlisted, accepted, declined, invited
    match_score = Column(Float, default=0.0)
    match_explanation = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    project = relationship("FreelancerProject", back_populates="proposals")
    freelancer = relationship("User", back_populates="proposals")


class HiringRequirement(Base):
    __tablename__ = "hiring_requirements"

    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    company_name = Column(String(255), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    required_qualifications = Column(JSON, default=list)
    required_skills = Column(JSON, default=list)
    preferred_skills = Column(JSON, default=list)
    experience_level = Column(String(64), default="Entry / Mid")
    min_experience_years = Column(Float, default=0.0)
    location = Column(String(255), default="Remote / Hybrid")
    work_mode = Column(String(64), default="Hybrid")
    salary_range = Column(String(128), default="")
    status = Column(String(64), default="active")
    is_demo = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    employer = relationship("User", back_populates="hiring_requirements")


class SavedCandidate(Base):
    __tablename__ = "saved_candidates"

    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    candidate_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    requirement_id = Column(Integer, ForeignKey("hiring_requirements.id", ondelete="SET NULL"), nullable=True)
    stage = Column(String(64), default="saved", nullable=False)
    notes = Column(Text, default="")
    match_score = Column(Float, default=0.0)
    match_explanation = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)


class SkillGapAnalysis(Base):
    __tablename__ = "skill_gap_analyses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    target_role = Column(String(255), nullable=False)
    current_skills = Column(JSON, default=list)
    required_skills = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)
    completed_skills = Column(JSON, default=list)
    roadmap = Column(JSON, default=list)
    readiness_score = Column(Float, default=0.0)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="skill_gap_analyses")


class MemoryActivityLog(Base):
    __tablename__ = "memory_activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    geniffy_space = Column(String(255), nullable=False)
    operation = Column(String(64), nullable=False)  # remember, recall, briefing, correct, forget
    topic = Column(String(255), default="")
    summary = Column(Text, nullable=False)
    status = Column(String(32), nullable=False)  # synced, failed, unconfigured
    geniffy_record_id = Column(String(255), default="")
    error_message = Column(Text, default="")
    response_preview = Column(Text, default="")
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    user = relationship("User", back_populates="memory_logs")
