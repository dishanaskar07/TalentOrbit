from sqlalchemy.orm import Session

from app.memory import is_geniffy_configured, remember
from app.models import (
    Application,
    FreelancerProject,
    HiringRequirement,
    JobListing,
    MemoryActivityLog,
    ProjectProposal,
    Resume,
    SavedCandidate,
    SavedOpportunity,
    SkillGapAnalysis,
    User,
    UserProfile,
)
from app.services.security import hash_password


def _ensure_user(db: Session, email: str, full_name: str, role: str, pw_hash: str, profile_kwargs: dict) -> User:
    user = db.query(User).filter(User.email == email).first()
    if user:
        return user
    user = User(
        email=email,
        hashed_password=pw_hash,
        full_name=full_name,
        role=role,
        is_demo=True,
    )
    db.add(user)
    db.flush()
    db.add(UserProfile(user_id=user.id, **profile_kwargs))
    return user


def _ensure_resume(db: Session, user: User, **kwargs) -> None:
    if db.query(Resume).filter(Resume.user_id == user.id).count() == 0:
        db.add(Resume(user_id=user.id, email=user.email, full_name=user.full_name, **kwargs))


def _ensure_skill_gap(db: Session, user: User, **kwargs) -> None:
    if db.query(SkillGapAnalysis).filter(SkillGapAnalysis.user_id == user.id).count() == 0:
        db.add(SkillGapAnalysis(user_id=user.id, **kwargs))


def seed_demo_data(db: Session) -> None:
    """Idempotently populate realistic sample users, resumes, jobs, projects, proposals, and pipelines."""
    demo_pw = hash_password("TalentOrbitDemo123!")

    # ---------- 1. STUDENTS ----------
    aarav = _ensure_user(
        db,
        email="aarav.student@talentorbit.demo",
        full_name="Aarav Sharma",
        role="student",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="B.Tech CS (2027) · Python, SQL, Pandas & Backend APIs",
            bio="Final-year undergraduate building data pipelines and FastAPI services. Looking for summer ML or backend internships.",
            location="Bengaluru, India",
            phone="+91-98765-43210",
            university="NIT Karnataka",
            degree="B.Tech in Computer Science",
            graduation_year="2027",
            experience_years=0.5,
            current_role="CS Undergraduate",
            target_role="Machine Learning Intern",
            preferred_roles=["Machine Learning Intern", "Python Developer Intern", "Data Analyst Intern"],
            preferred_locations=["Bengaluru", "Remote", "Hyderabad"],
            work_mode_preference="Hybrid",
            technical_skills=["Python", "SQL", "Pandas", "NumPy", "FastAPI", "Git"],
            soft_skills=["Problem Solving", "Technical Writing", "Team Collaboration"],
            certifications=["DeepLearning.AI Python for Data Science", "AWS Cloud Practitioner"],
            achievements=["Top 5 Finalist at Campus Hackathon 2026", "Merged 3 documentation PRs to FastAPI"],
            github_url="https://github.com/aarav-sharma-dev",
            linkedin_url="https://linkedin.com/in/aarav-sharma-cs",
            is_discoverable=True,
        ),
    )

    ananya = _ensure_user(
        db,
        email="ananya.student@talentorbit.demo",
        full_name="Ananya Iyer",
        role="student",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="B.E. Information Science (2027) · React, TypeScript & UI Engineering",
            bio="Frontend-focused student building accessible design systems and interactive analytics dashboards.",
            location="Chennai, India",
            phone="+91-98201-55412",
            university="Anna University",
            degree="B.E. in Information Science",
            graduation_year="2027",
            experience_years=0.5,
            current_role="Undergraduate Developer",
            target_role="Full-Stack Developer",
            preferred_roles=["Frontend Intern", "Full-Stack Developer", "React Developer Intern"],
            preferred_locations=["Chennai", "Bengaluru", "Remote"],
            work_mode_preference="Remote",
            technical_skills=["TypeScript", "React", "JavaScript", "Tailwind CSS", "HTML", "CSS", "Git", "Figma"],
            soft_skills=["Design Critique", "User Research", "Clear Communication"],
            certifications=["Meta Front-End Developer Certificate"],
            achievements=["Designed campus timetable app used by 1,400+ students"],
            github_url="https://github.com/ananya-iyer-ui",
            is_discoverable=True,
        ),
    )

    # ---------- 2. JOB SEEKERS ----------
    meera = _ensure_user(
        db,
        email="meera.ml@talentorbit.demo",
        full_name="Meera Krishnan",
        role="job_seeker",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Applied AI & Backend Engineer · Python, PyTorch, FastAPI, PostgreSQL",
            bio="2.5 years building document retrieval pipelines, FastAPI services, and TypeScript internal tools.",
            location="Hyderabad, India",
            university="IIIT Hyderabad",
            degree="M.Tech in Artificial Intelligence",
            graduation_year="2024",
            experience_years=2.5,
            current_role="Software Engineer (ML)",
            target_role="AI Engineer",
            preferred_roles=["AI Engineer", "Machine Learning Engineer", "Backend Python Engineer"],
            preferred_locations=["Hyderabad", "Bengaluru", "Remote"],
            work_mode_preference="Remote",
            technical_skills=["Python", "PyTorch", "Scikit-learn", "FastAPI", "React", "TypeScript", "PostgreSQL", "LLM", "RAG", "Docker"],
            soft_skills=["System Design", "Mentorship", "Technical Reviews"],
            certifications=["TensorFlow Developer Certificate", "Google Cloud Professional ML Engineer"],
            achievements=["Co-authored workshop paper on hybrid dense-sparse retrieval"],
            is_discoverable=True,
        ),
    )

    rohan = _ensure_user(
        db,
        email="rohan.data@talentorbit.demo",
        full_name="Rohan Verma",
        role="job_seeker",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Product & BI Data Analyst · SQL, Python, Pandas, Power BI",
            bio="1.5 years translating clickstream and funnel telemetry into automated weekly executive reporting.",
            location="Pune, India",
            university="Pune Institute of Computer Technology",
            degree="B.E. in Information Technology",
            graduation_year="2024",
            experience_years=1.5,
            current_role="Junior Data Analyst",
            target_role="Data Analyst",
            preferred_roles=["Data Analyst", "Product Analyst", "Analytics Engineer"],
            preferred_locations=["Pune", "Mumbai", "Remote"],
            work_mode_preference="Hybrid",
            technical_skills=["SQL", "Python", "Pandas", "Power BI", "Statistics", "Data Visualization", "PostgreSQL"],
            soft_skills=["Stakeholder Reporting", "Experiment Design"],
            certifications=["Google Data Analytics Professional Certificate"],
            achievements=["Cut manual weekly cohort reporting time from 6 hrs to 20 mins"],
            is_discoverable=True,
        ),
    )

    siddharth = _ensure_user(
        db,
        email="siddharth.cloud@talentorbit.demo",
        full_name="Siddharth Rao",
        role="job_seeker",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Backend & DevOps Engineer · Go, Python, Docker, Kubernetes, AWS",
            bio="3 years managing CI/CD pipelines, containerized microservices, and high-throughput Postgres clusters.",
            location="Bengaluru, India",
            university="RV College of Engineering",
            degree="B.E. in Computer Science",
            graduation_year="2023",
            experience_years=3.0,
            current_role="Site Reliability Engineer",
            target_role="Backend / Platform Engineer",
            preferred_roles=["Platform Engineer", "Backend Engineer", "DevOps Engineer"],
            preferred_locations=["Bengaluru", "Remote"],
            work_mode_preference="Hybrid",
            technical_skills=["Python", "Go", "Docker", "Kubernetes", "AWS", "PostgreSQL", "Linux", "CI/CD", "REST API", "Redis"],
            soft_skills=["Incident Response", "On-call Documentation"],
            certifications=["AWS Solutions Architect Associate", "CKA (Certified Kubernetes Administrator)"],
            achievements=["Reduced container image build times by 52% across 18 services"],
            is_discoverable=True,
        ),
    )

    # ---------- 3. FREELANCERS ----------
    kavya = _ensure_user(
        db,
        email="kavya.freelance@talentorbit.demo",
        full_name="Kavya Nair",
        role="freelancer",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Full-Stack & AI Product Contractor · React, TypeScript, FastAPI, Postgres",
            bio="Delivered 14 production web applications and internal AI tools for seed and Series A software teams.",
            location="Remote (Bengaluru)",
            degree="B.Tech Computer Science",
            university="NIT Calicut",
            graduation_year="2022",
            experience_years=4.0,
            target_role="Full-Stack & AI Contractor",
            technical_skills=["React", "TypeScript", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "LLM", "RAG", "Docker"],
            soft_skills=["Product Scoping", "Async Updates"],
            portfolio_url="https://kavyanair.dev",
            hourly_rate=45.0,
            availability="Available (30 hrs/week)",
            preferred_categories=["Full-Stack & AI", "LLM Copilots", "SaaS MVP"],
            portfolio_projects=[
                {
                    "title": "PulseDocs Retrieval Workspace",
                    "description": "Multi-tenant document search workbench with FastAPI, Postgres, and React.",
                    "tech_stack": ["React", "TypeScript", "FastAPI", "PostgreSQL", "LLM"],
                },
                {
                    "title": "FinTrack Billing & Cohort Portal",
                    "description": "Subscription analytics dashboard serving 5,000+ monthly active workspace seats.",
                    "tech_stack": ["React", "Tailwind CSS", "Python", "PostgreSQL"],
                },
            ],
            is_discoverable=True,
        ),
    )

    devansh = _ensure_user(
        db,
        email="dev.mlfreelance@talentorbit.demo",
        full_name="Devansh Patel",
        role="freelancer",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="MLOps & Predictive Modeling Specialist · Python, Scikit-learn, PyTorch, AWS",
            bio="Builds churn models, demand forecasting pipelines, and low-latency inference services.",
            location="Remote (Ahmedabad)",
            degree="M.Sc. Data Science",
            university="DAIICT",
            graduation_year="2023",
            experience_years=3.0,
            target_role="MLOps Freelancer",
            technical_skills=["Python", "Scikit-learn", "PyTorch", "Pandas", "Feature Engineering", "Model Evaluation", "FastAPI", "AWS", "Docker"],
            soft_skills=["Experiment Rigor", "Clear Handover Docs"],
            hourly_rate=38.0,
            availability="Available (25 hrs/week)",
            preferred_categories=["Machine Learning", "Data Engineering", "Full-Stack & AI"],
            portfolio_projects=[
                {
                    "title": "E-Commerce Churn & LTV Scorer",
                    "description": "Gradient-boosted churn scoring pipeline exposed via FastAPI batch endpoints.",
                    "tech_stack": ["Python", "Scikit-learn", "Pandas", "FastAPI"],
                }
            ],
            is_discoverable=True,
        ),
    )

    ishita = _ensure_user(
        db,
        email="ishita.design@talentorbit.demo",
        full_name="Ishita Sen",
        role="freelancer",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Design Engineer & Frontend Specialist · React, TypeScript, Figma, Tailwind",
            bio="Partners with technical founders to turn rough wireframes into responsive production React interfaces.",
            location="Remote (Kolkata)",
            degree="B.Des + CS Minor",
            university="IIT Guwahati",
            graduation_year="2022",
            experience_years=3.5,
            target_role="Design Engineer",
            technical_skills=["React", "TypeScript", "JavaScript", "Tailwind CSS", "Figma", "UI/UX Design", "Next.js", "HTML", "CSS"],
            soft_skills=["Design Systems", "Stakeholder Alignment"],
            hourly_rate=42.0,
            availability="Available (35 hrs/week)",
            preferred_categories=["Frontend & Design Systems", "SaaS MVP", "Full-Stack & AI"],
            portfolio_projects=[
                {
                    "title": "Ledgerly Component Library",
                    "description": "Built 40+ accessible React + TypeScript primitives and documentation portal.",
                    "tech_stack": ["React", "TypeScript", "Tailwind CSS", "Figma"],
                }
            ],
            is_discoverable=True,
        ),
    )

    # ---------- 4. CLIENTS ----------
    sara = _ensure_user(
        db,
        email="sara.client@talentorbit.demo",
        full_name="Sara Deshmukh",
        role="client",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Founder, NovaFlow Studio · Commissioning Full-Stack & ML MVPs",
            bio="Building B2B workflow automation tools and contracting specialized full-stack and ML engineers.",
            location="Mumbai, India",
            phone="+91-98200-11223",
            company_name="NovaFlow Studio (Sample)",
            company_size="10-50",
            industry="B2B SaaS",
            budget_preference="$1,500 - $4,500 fixed / $35-$55 hourly",
            preferred_categories=["Full-Stack & AI", "LLM Copilots", "Machine Learning"],
            technical_skills=["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Scikit-learn", "LLM"],
            preferred_locations=["Remote", "Mumbai", "Bengaluru"],
            work_mode_preference="Remote",
        ),
    )

    kabir = _ensure_user(
        db,
        email="kabir.client@talentorbit.demo",
        full_name="Kabir Malhotra",
        role="client",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Product Lead, MedBridge Health · Commissioning Clinical UI & OCR Pipelines",
            bio="Commissioning clinical data integrations, OCR pipelines, and internal React dashboards.",
            location="Gurugram, India",
            phone="+91-98111-44556",
            company_name="MedBridge Health (Sample)",
            company_size="50-200",
            industry="HealthTech",
            budget_preference="$2,000 - $6,000 fixed / $40-$60 hourly",
            preferred_categories=["Data Engineering", "Frontend & Design Systems"],
            technical_skills=["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "Figma", "Docker"],
            preferred_locations=["Remote", "Gurugram"],
            work_mode_preference="Remote",
        ),
    )

    # ---------- 5. EMPLOYERS ----------
    vikram = _ensure_user(
        db,
        email="vikram.employer@talentorbit.demo",
        full_name="Vikram Mehta",
        role="employer",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="VP of Engineering, OrbitStack Systems · Hiring Backend, ML & Intern Talent",
            bio="Hiring backend, applied ML, and data engineering talent across Bengaluru and remote.",
            location="Bengaluru, India",
            phone="+91-99001-77889",
            company_name="OrbitStack Systems (Sample)",
            company_size="50-200",
            industry="Enterprise Software",
            budget_preference="INR 18L - 32L / yr · Internships INR 35k/mo",
            technical_skills=["Python", "FastAPI", "PostgreSQL", "Scikit-learn", "LLM", "RAG", "React", "Docker"],
            preferred_locations=["Bengaluru", "Remote"],
            work_mode_preference="Hybrid",
        ),
    )

    neha = _ensure_user(
        db,
        email="neha.employer@talentorbit.demo",
        full_name="Neha Kapoor",
        role="employer",
        pw_hash=demo_pw,
        profile_kwargs=dict(
            headline="Head of Talent, PayBridge FinTech · Hiring Platform, Backend & Analytics Engineers",
            bio="Recruiting platform engineers, frontend developers, and data analysts for high-throughput payments infrastructure.",
            location="Mumbai, India",
            phone="+91-98204-99001",
            company_name="PayBridge FinTech (Sample)",
            company_size="200-500",
            industry="FinTech",
            budget_preference="INR 14L - 34L / yr",
            technical_skills=["Docker", "Kubernetes", "AWS", "PostgreSQL", "Python", "Go", "React", "TypeScript", "SQL", "CI/CD"],
            preferred_locations=["Mumbai", "Bengaluru", "Remote"],
            work_mode_preference="Hybrid",
        ),
    )

    # ---------- RESUMES FOR ALL CANDIDATES & FREELANCERS ----------
    _ensure_resume(
        db,
        aarav,
        title="Aarav Sharma — ML & Python Intern",
        template_id="executive_navy",
        phone="+91-98765-43210",
        location="Bengaluru, India",
        career_objective="Computer Science undergraduate skilled in Python, SQL, and Pandas seeking a Machine Learning or Python Developer Internship to build production data systems.",
        education=[{"degree": "B.Tech Computer Science", "institution": "NIT Karnataka", "graduation_year": "2027"}],
        technical_skills=["Python", "SQL", "Pandas", "NumPy", "FastAPI", "Git"],
        soft_skills=["Problem Solving", "Technical Writing", "Collaboration"],
        projects=[
            {"title": "Campus Placement Predictor", "tech_stack": ["Python", "Pandas", "SQL", "FastAPI"], "description": "Built a REST API and analytics pipeline processing 2,000+ student records to identify career readiness trends."},
            {"title": "Smart Expense Categorizer", "tech_stack": ["Python", "SQL", "NLP"], "description": "Automated transaction classification cutting manual tagging effort by 70%."},
        ],
        certifications=["DeepLearning.AI Python for Data Science", "AWS Cloud Practitioner"],
        internships=[{"role": "Backend Engineering Intern", "company": "FinPulse Labs (Sample)", "duration": "May 2026 - Jul 2026", "description": "Engineered FastAPI endpoints and PostgreSQL queries for internal analytics dashboards."}],
        achievements=["Top 5 Finalist at Campus Hackathon 2026"],
        ats_score=86.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        ananya,
        title="Ananya Iyer — Frontend & React Engineer",
        template_id="modern_linear",
        phone="+91-98201-55412",
        location="Chennai, India",
        career_objective="Information Science undergraduate focused on React, TypeScript, and accessible UI architecture.",
        education=[{"degree": "B.E. Information Science", "institution": "Anna University", "graduation_year": "2027"}],
        technical_skills=["TypeScript", "React", "JavaScript", "Tailwind CSS", "Figma", "Git"],
        projects=[
            {"title": "Campus Timetable & Room Finder", "tech_stack": ["React", "TypeScript", "Tailwind CSS"], "description": "Shipped responsive scheduling web app adopted by 1,400+ students."},
            {"title": "Accessible Form Primitives", "tech_stack": ["React", "TypeScript", "CSS"], "description": "Built keyboard-navigable form components passing WCAG AA audits."},
        ],
        internships=[{"role": "UI Engineering Intern", "company": "PixelCraft Studio (Sample)", "duration": "Jun 2026 - Aug 2026", "description": "Implemented reusable Tailwind and React components from Figma specs."}],
        ats_score=84.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        meera,
        title="Meera Krishnan — Applied AI Engineer",
        template_id="ats_classic",
        location="Hyderabad, India",
        career_objective="M.Tech AI graduate with 2.5 years shipping RAG systems, PyTorch models, and FastAPI + React platforms.",
        education=[{"degree": "M.Tech Artificial Intelligence", "institution": "IIIT Hyderabad", "graduation_year": "2024"}],
        technical_skills=["Python", "PyTorch", "Scikit-learn", "FastAPI", "React", "TypeScript", "PostgreSQL", "LLM", "RAG", "Docker"],
        projects=[{"title": "Hybrid Retrieval Bench", "tech_stack": ["Python", "PyTorch", "PostgreSQL"], "description": "Evaluated dense + BM25 reranking pipelines across 12k technical docs."}],
        work_experience=[{"role": "AI Software Engineer", "company": "DocuSense Systems (Sample)", "duration": "Jul 2024 - Present", "description": "Architected hybrid retrieval pipelines serving 40k daily queries under 350ms p95 latency."}],
        certifications=["TensorFlow Developer Certificate", "Google Cloud Professional ML Engineer"],
        ats_score=94.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        rohan,
        title="Rohan Verma — Product & BI Data Analyst",
        template_id="executive_navy",
        location="Pune, India",
        career_objective="Data analyst with 1.5 years experience turning product telemetry and SQL warehouse data into automated executive dashboards.",
        education=[{"degree": "B.E. Information Technology", "institution": "PICT Pune", "graduation_year": "2024"}],
        technical_skills=["SQL", "Python", "Pandas", "Power BI", "Statistics", "Data Visualization", "PostgreSQL"],
        projects=[{"title": "Checkout Funnel Attribution", "tech_stack": ["SQL", "Python", "Pandas"], "description": "Identified 14% drop-off stage in mobile onboarding via cohort analysis."}],
        work_experience=[{"role": "Junior Data Analyst", "company": "ShopMetrics (Sample)", "duration": "Jun 2024 - Present", "description": "Automated weekly retention dashboards in Power BI and SQL."}],
        ats_score=88.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        siddharth,
        title="Siddharth Rao — Platform & DevOps Engineer",
        template_id="ats_classic",
        location="Bengaluru, India",
        career_objective="Site reliability and backend engineer with 3 years scaling Kubernetes clusters, PostgreSQL databases, and Go/Python services.",
        education=[{"degree": "B.E. Computer Science", "institution": "RVCE Bengaluru", "graduation_year": "2023"}],
        technical_skills=["Python", "Go", "Docker", "Kubernetes", "AWS", "PostgreSQL", "Linux", "CI/CD", "REST API", "Redis"],
        projects=[{"title": "Zero-Downtime Postgres Migrator", "tech_stack": ["Go", "PostgreSQL", "Docker"], "description": "Automated schema rollout verification across staging and production clusters."}],
        work_experience=[{"role": "Site Reliability Engineer", "company": "CloudScale Infra (Sample)", "duration": "Jul 2023 - Present", "description": "Managed EKS clusters and cut CI build times by 52% across 18 microservices."}],
        certifications=["AWS Solutions Architect Associate", "CKA"],
        ats_score=91.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        kavya,
        title="Kavya Nair — Full-Stack & AI Contractor",
        template_id="modern_linear",
        location="Bengaluru, India",
        career_objective="Senior full-stack contractor delivering FastAPI, React, TypeScript, and PostgreSQL products for startups.",
        education=[{"degree": "B.Tech Computer Science", "institution": "NIT Calicut", "graduation_year": "2022"}],
        technical_skills=["React", "TypeScript", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "LLM", "RAG", "Docker"],
        projects=[
            {"title": "PulseDocs Retrieval Workspace", "tech_stack": ["React", "FastAPI", "PostgreSQL"], "description": "Delivered multi-tenant document search SaaS in 6 weeks."},
            {"title": "FinTrack Billing Portal", "tech_stack": ["React", "Tailwind CSS", "Python"], "description": "Built cohort analytics for 5,000+ monthly active users."},
        ],
        work_experience=[{"role": "Independent Full-Stack Consultant", "company": "Self-Employed", "duration": "2022 - Present", "description": "Shipped 14 production web and AI applications for seed-stage founders."}],
        ats_score=93.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        devansh,
        title="Devansh Patel — MLOps & Modeling Specialist",
        template_id="executive_navy",
        location="Ahmedabad, India",
        career_objective="MLOps specialist building Scikit-learn/PyTorch models and production FastAPI inference pipelines.",
        education=[{"degree": "M.Sc. Data Science", "institution": "DAIICT", "graduation_year": "2023"}],
        technical_skills=["Python", "Scikit-learn", "PyTorch", "Pandas", "Feature Engineering", "Model Evaluation", "FastAPI", "AWS", "Docker"],
        projects=[{"title": "E-Commerce Churn & LTV Scorer", "tech_stack": ["Python", "Scikit-learn", "FastAPI"], "description": "Deployed batch and real-time churn API with calibrated probability outputs."}],
        work_experience=[{"role": "ML Contractor", "company": "Independent", "duration": "2023 - Present", "description": "Delivered predictive analytics pipelines for 6 retail and SaaS clients."}],
        ats_score=89.0,
        is_primary=True,
    )

    _ensure_resume(
        db,
        ishita,
        title="Ishita Sen — Design Engineer",
        template_id="modern_linear",
        location="Kolkata, India",
        career_objective="Design engineer bridging Figma systems and accessible React + TypeScript component libraries.",
        education=[{"degree": "B.Des + CS Minor", "institution": "IIT Guwahati", "graduation_year": "2022"}],
        technical_skills=["React", "TypeScript", "JavaScript", "Tailwind CSS", "Figma", "UI/UX Design", "Next.js", "HTML", "CSS"],
        projects=[{"title": "Ledgerly Component Library", "tech_stack": ["React", "TypeScript", "Figma"], "description": "Authored 40+ accessible UI primitives with interactive docs."}],
        work_experience=[{"role": "Product Design Engineer", "company": "CraftUI Studio (Sample)", "duration": "2022 - Present", "description": "Owned frontend design tokens and React architecture across 5 client launches."}],
        ats_score=90.0,
        is_primary=True,
    )

    # ---------- SKILL GAP ANALYSES ----------
    _ensure_skill_gap(
        db,
        aarav,
        target_role="Machine Learning Intern",
        current_skills=["Python", "SQL", "Pandas", "NumPy", "Git"],
        required_skills=["Python", "SQL", "Pandas", "NumPy", "Scikit-learn", "Feature Engineering", "Model Evaluation", "Machine Learning Algorithms", "Git"],
        missing_skills=["Scikit-learn", "Feature Engineering", "Model Evaluation", "Machine Learning Algorithms"],
        completed_skills=["Python", "SQL", "Pandas", "NumPy", "Git"],
        roadmap=[
            {"skill": "Scikit-learn", "priority": "High", "status": "pending", "estimated_hours": 18, "resources": ["Scikit-learn User Guide", "Hands-On ML with Scikit-Learn"]},
            {"skill": "Feature Engineering", "priority": "High", "status": "pending", "estimated_hours": 14, "resources": ["Kaggle Feature Engineering Course"]},
            {"skill": "Model Evaluation", "priority": "High", "status": "pending", "estimated_hours": 10, "resources": ["Scikit-learn Model Evaluation Docs"]},
            {"skill": "Machine Learning Algorithms", "priority": "High", "status": "pending", "estimated_hours": 24, "resources": ["Stanford CS229 Notes", "StatQuest ML Playlist"]},
        ],
        readiness_score=55.6,
    )
    _ensure_skill_gap(
        db,
        ananya,
        target_role="Full-Stack Developer",
        current_skills=["TypeScript", "React", "Tailwind CSS", "Git"],
        required_skills=["TypeScript", "React", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "REST API", "Docker", "Git"],
        missing_skills=["Python", "FastAPI", "PostgreSQL", "REST API", "Docker"],
        completed_skills=["TypeScript", "React", "Tailwind CSS", "Git"],
        roadmap=[
            {"skill": "Python", "priority": "High", "status": "pending", "estimated_hours": 15, "resources": ["Official Python Docs"]},
            {"skill": "FastAPI", "priority": "High", "status": "pending", "estimated_hours": 14, "resources": ["FastAPI Tutorial"]},
            {"skill": "PostgreSQL", "priority": "High", "status": "pending", "estimated_hours": 12, "resources": ["PostgreSQL Tutorial"]},
            {"skill": "REST API", "priority": "High", "status": "pending", "estimated_hours": 8, "resources": ["MDN HTTP Docs"]},
            {"skill": "Docker", "priority": "Medium", "status": "pending", "estimated_hours": 10, "resources": ["Docker Docs"]},
        ],
        readiness_score=44.4,
    )
    _ensure_skill_gap(
        db,
        meera,
        target_role="AI Engineer",
        current_skills=["Python", "LLM", "RAG", "FastAPI", "PyTorch", "Docker"],
        required_skills=["Python", "LLM", "RAG", "FastAPI", "PyTorch", "Vector Databases", "Docker"],
        missing_skills=["Vector Databases"],
        completed_skills=["Python", "LLM", "RAG", "FastAPI", "PyTorch", "Docker"],
        roadmap=[
            {"skill": "Vector Databases", "priority": "Medium", "status": "pending", "estimated_hours": 8, "resources": ["pgvector & Qdrant Guides"]},
        ],
        readiness_score=85.7,
    )
    _ensure_skill_gap(
        db,
        rohan,
        target_role="Data Analyst Intern",
        current_skills=["SQL", "Python", "Pandas", "Statistics", "Data Visualization", "Power BI"],
        required_skills=["SQL", "Python", "Pandas", "Statistics", "Data Visualization", "Power BI"],
        missing_skills=[],
        completed_skills=["SQL", "Python", "Pandas", "Statistics", "Data Visualization", "Power BI"],
        roadmap=[
            {"skill": "SQL", "priority": "High", "status": "completed", "estimated_hours": 14, "resources": ["Mode SQL Analytics"]},
            {"skill": "Statistics", "priority": "High", "status": "completed", "estimated_hours": 16, "resources": ["StatQuest Statistics"]},
        ],
        readiness_score=100.0,
    )

    # ---------- JOB & INTERNSHIP DATASET ----------
    sample_jobs = [
        JobListing(
            title="Python Developer Intern",
            company="CloudPulse Systems (Sample)",
            location="Bengaluru, India",
            work_mode="Hybrid",
            job_type="internship",
            description="Build FastAPI microservices, optimize PostgreSQL queries, and automate Python ETL ingestion jobs.",
            required_skills=["Python", "FastAPI", "SQL", "Git", "REST API"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="Pursuing B.Tech / B.E. in CS or IT",
            salary_or_stipend="INR 35,000 / month",
            source_platform="Internshala (Sample)",
            apply_url="https://internshala.com/internships/python-internship/",
            posted_at="2026-12-16",
            is_demo=True,
            external_id="demo_internshala_py_1",
        ),
        JobListing(
            title="Machine Learning Intern",
            company="NeuralGrid Labs (Sample)",
            location="Remote",
            work_mode="Remote",
            job_type="internship",
            description="Work on tabular classification, feature engineering, Scikit-learn evaluation pipelines, and Pandas preprocessing.",
            required_skills=["Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "Feature Engineering", "Model Evaluation"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="B.Tech / M.Sc. in CS, AI, or Data Science",
            salary_or_stipend="INR 40,000 / month",
            source_platform="LinkedIn (Sample)",
            apply_url="https://www.linkedin.com/jobs/search/?keywords=Machine+Learning+Intern",
            posted_at="2026-12-17",
            is_demo=True,
            external_id="demo_linkedin_ml_1",
        ),
        JobListing(
            title="Data Analyst Intern",
            company="MetricFlow Commerce (Sample)",
            location="Hyderabad, India",
            work_mode="Hybrid",
            job_type="internship",
            description="Analyze checkout funnel drop-offs, write analytical SQL queries, and build Power BI & Pandas reports.",
            required_skills=["SQL", "Python", "Pandas", "Statistics", "Data Visualization", "Power BI"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="Bachelor's degree in STEM / Analytics",
            salary_or_stipend="INR 28,000 / month",
            source_platform="Naukri (Sample)",
            apply_url="https://www.naukri.com/data-analyst-intern-jobs",
            posted_at="2026-12-15",
            is_demo=True,
            external_id="demo_naukri_da_1",
        ),
        JobListing(
            title="Frontend React Intern",
            company="Kinetix Design Studio (Sample)",
            location="Chennai, India",
            work_mode="Remote",
            job_type="internship",
            description="Implement responsive React + TypeScript interfaces from Figma specs using Tailwind CSS.",
            required_skills=["React", "TypeScript", "Tailwind CSS", "JavaScript", "Figma", "Git"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="Pursuing B.Tech / B.E. / B.Des",
            salary_or_stipend="INR 30,000 / month",
            source_platform="Internshala (Sample)",
            apply_url="https://internshala.com/internships/front-end-development-internship/",
            posted_at="2026-12-16",
            is_demo=True,
            external_id="demo_internshala_fe_1",
        ),
        JobListing(
            title="Full-Stack AI Engineer (React + FastAPI)",
            company="VectorForge Startup (Sample)",
            location="Remote",
            work_mode="Remote",
            job_type="job",
            description="Early-stage engineering team hiring a builder fluent in TypeScript, React, Tailwind CSS, Python, FastAPI, PostgreSQL, and LLM APIs.",
            required_skills=["React", "TypeScript", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "LLM"],
            experience_required="1-3 years",
            min_experience_years=1.0,
            education_required="Bachelor's in CS or equivalent portfolio",
            salary_or_stipend="$65,000 - $90,000 / yr",
            source_platform="Wellfound (Sample)",
            apply_url="https://wellfound.com/jobs",
            posted_at="2026-12-17",
            is_demo=True,
            external_id="demo_wellfound_fs_1",
        ),
        JobListing(
            title="Junior Backend Python Engineer",
            company="FinScale Technologies (Sample)",
            location="Pune, India",
            work_mode="On-site",
            job_type="job",
            description="Build resilient REST APIs with Python, FastAPI, SQLAlchemy, PostgreSQL, and Docker in a fintech environment.",
            required_skills=["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Docker", "REST API"],
            experience_required="1-2 years",
            min_experience_years=1.0,
            education_required="B.Tech / B.E. in CS",
            salary_or_stipend="INR 12L - 16L / yr",
            source_platform="Indeed (Sample)",
            apply_url="https://www.indeed.com/jobs?q=Python+Backend+Engineer",
            posted_at="2026-12-14",
            is_demo=True,
            external_id="demo_indeed_py_1",
        ),
        JobListing(
            title="Applied AI / RAG Engineer",
            company="DocuMind Enterprise (Sample)",
            location="Hyderabad, India",
            work_mode="Hybrid",
            job_type="job",
            description="Design retrieval pipelines, evaluate LLM grounding, and scale FastAPI + Docker inference services.",
            required_skills=["Python", "PyTorch", "LLM", "RAG", "FastAPI", "PostgreSQL", "Docker"],
            experience_required="2-4 years",
            min_experience_years=2.0,
            education_required="B.Tech / M.Tech in CS or AI",
            salary_or_stipend="INR 22L - 32L / yr",
            source_platform="LinkedIn (Sample)",
            apply_url="https://www.linkedin.com/jobs/search/?keywords=AI+Engineer",
            posted_at="2026-12-17",
            is_demo=True,
            external_id="demo_linkedin_rag_1",
        ),
        JobListing(
            title="Platform & DevOps Engineer",
            company="PayBridge FinTech (Sample)",
            location="Bengaluru, India",
            work_mode="Hybrid",
            job_type="job",
            description="Own Kubernetes clusters, AWS infrastructure, CI/CD pipelines, and Postgres reliability.",
            required_skills=["Docker", "Kubernetes", "AWS", "Linux", "CI/CD", "PostgreSQL", "Python", "Go"],
            experience_required="2-5 years",
            min_experience_years=2.0,
            education_required="B.Tech / B.E. in CS",
            salary_or_stipend="INR 20L - 28L / yr",
            source_platform="Naukri (Sample)",
            apply_url="https://www.naukri.com/devops-engineer-jobs",
            posted_at="2026-12-15",
            is_demo=True,
            external_id="demo_naukri_devops_1",
        ),
        JobListing(
            title="Product Data Analyst",
            company="CartPulse Retail (Sample)",
            location="Pune, India",
            work_mode="Hybrid",
            job_type="job",
            description="Partner with product managers on A/B test analysis, SQL data modeling, and Power BI dashboards.",
            required_skills=["SQL", "Python", "Pandas", "Statistics", "Power BI", "PostgreSQL"],
            experience_required="1-3 years",
            min_experience_years=1.0,
            education_required="Bachelor's in Engineering, Math, or Economics",
            salary_or_stipend="INR 10L - 14L / yr",
            source_platform="Indeed (Sample)",
            apply_url="https://www.indeed.com/jobs?q=Product+Data+Analyst",
            posted_at="2026-12-13",
            is_demo=True,
            external_id="demo_indeed_pda_1",
        ),
        JobListing(
            title="UI/UX Design Engineer (React + Figma)",
            company="RelayOps Labs (Sample)",
            location="Remote",
            work_mode="Remote",
            job_type="job",
            description="Own our component library in React, TypeScript, and Tailwind CSS alongside Figma design tokens.",
            required_skills=["React", "TypeScript", "Tailwind CSS", "Figma", "UI/UX Design", "Next.js"],
            experience_required="2-4 years",
            min_experience_years=2.0,
            education_required="Design or Engineering degree / strong portfolio",
            salary_or_stipend="$55,000 - $80,000 / yr",
            source_platform="Wellfound (Sample)",
            apply_url="https://wellfound.com/jobs",
            posted_at="2026-12-16",
            is_demo=True,
            external_id="demo_wellfound_de_1",
        ),
    ]
    for job in sample_jobs:
        if not db.query(JobListing).filter(JobListing.external_id == job.external_id).first():
            db.add(job)
    db.flush()

    # ---------- SAVED OPPORTUNITIES & APPLICATIONS ----------
    py_intern = db.query(JobListing).filter(JobListing.external_id == "demo_internshala_py_1").first()
    ml_intern = db.query(JobListing).filter(JobListing.external_id == "demo_linkedin_ml_1").first()
    da_intern = db.query(JobListing).filter(JobListing.external_id == "demo_naukri_da_1").first()
    fe_intern = db.query(JobListing).filter(JobListing.external_id == "demo_internshala_fe_1").first()
    rag_job = db.query(JobListing).filter(JobListing.external_id == "demo_linkedin_rag_1").first()
    devops_job = db.query(JobListing).filter(JobListing.external_id == "demo_naukri_devops_1").first()

    if db.query(SavedOpportunity).count() == 0 and py_intern and ml_intern and fe_intern and rag_job:
        db.add_all(
            [
                SavedOpportunity(user_id=aarav.id, job_id=py_intern.id, match_score=82.5, match_explanation={"explanation": ["Matched Python, FastAPI, SQL, Git."]}),
                SavedOpportunity(user_id=aarav.id, job_id=ml_intern.id, match_score=74.8, match_explanation={"explanation": ["Matched Python, Pandas, NumPy, SQL."]}),
                SavedOpportunity(user_id=ananya.id, job_id=fe_intern.id, match_score=94.0, match_explanation={"explanation": ["Exact stack fit: React, TypeScript, Tailwind CSS, Figma, Git."]}),
                SavedOpportunity(user_id=meera.id, job_id=rag_job.id, match_score=95.5, match_explanation={"explanation": ["Matches Python, PyTorch, LLM, RAG, FastAPI, PostgreSQL, Docker."]}),
            ]
        )

    if db.query(Application).count() == 0 and py_intern and da_intern and fe_intern and rag_job and devops_job:
        db.add_all(
            [
                Application(user_id=aarav.id, job_id=py_intern.id, target_title=py_intern.title, target_company=py_intern.company, source_platform=py_intern.source_platform, apply_url=py_intern.apply_url, status="interviewing", notes="Completed technical screening round; backend take-home submitted.", match_score=82.5),
                Application(user_id=aarav.id, job_id=da_intern.id, target_title=da_intern.title, target_company=da_intern.company, source_platform=da_intern.source_platform, apply_url=da_intern.apply_url, status="applied", notes="Submitted resume + GitHub analytics portfolio.", match_score=69.0),
                Application(user_id=ananya.id, job_id=fe_intern.id, target_title=fe_intern.title, target_company=fe_intern.company, source_platform=fe_intern.source_platform, apply_url=fe_intern.apply_url, status="interviewing", notes="Portfolio review scheduled for Friday.", match_score=94.0),
                Application(user_id=meera.id, job_id=rag_job.id, target_title=rag_job.title, target_company=rag_job.company, source_platform=rag_job.source_platform, apply_url=rag_job.apply_url, status="offer", notes="Final architecture round passed.", match_score=95.5),
                Application(user_id=siddharth.id, job_id=devops_job.id, target_title=devops_job.title, target_company=devops_job.company, source_platform=devops_job.source_platform, apply_url=devops_job.apply_url, status="interviewing", notes="Kubernetes troubleshooting round scheduled.", match_score=94.2),
            ]
        )

    # ---------- FREELANCER PROJECTS & PROPOSALS ----------
    if db.query(FreelancerProject).count() == 0:
        proj1 = FreelancerProject(
            client_id=sara.id,
            title="AI Recruitment Screening Copilot MVP",
            description="Build a FastAPI + React + TypeScript candidate screening MVP with PDF resume parsing and PostgreSQL persistence.",
            category="Full-Stack & AI",
            required_skills=["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "LLM"],
            budget_min=35.0,
            budget_max=55.0,
            budget_type="hourly",
            duration="6 weeks",
            experience_level="Intermediate",
            work_mode="Remote",
            status="open",
            is_demo=True,
        )
        proj2 = FreelancerProject(
            client_id=sara.id,
            title="Predictive Student Dropout & Skill Analytics Model",
            description="Train Scikit-learn classification models, engineer behavioral features, and expose metrics via a Python REST endpoint.",
            category="Machine Learning",
            required_skills=["Python", "Scikit-learn", "Pandas", "Feature Engineering", "Model Evaluation"],
            budget_min=1200.0,
            budget_max=2500.0,
            budget_type="fixed",
            duration="4 weeks",
            experience_level="Intermediate",
            work_mode="Remote",
            status="open",
            is_demo=True,
        )
        proj3 = FreelancerProject(
            client_id=kabir.id,
            title="Clinical Design System & Patient Intake Portal",
            description="Create a WCAG-accessible React + TypeScript component library and multi-step intake portal from Figma designs.",
            category="Frontend & Design Systems",
            required_skills=["React", "TypeScript", "Tailwind CSS", "Figma", "UI/UX Design"],
            budget_min=38.0,
            budget_max=50.0,
            budget_type="hourly",
            duration="5 weeks",
            experience_level="Intermediate",
            work_mode="Remote",
            status="open",
            is_demo=True,
        )
        proj4 = FreelancerProject(
            client_id=kabir.id,
            title="Automated Medical Invoice OCR & Postgres Pipeline",
            description="Extract structured line items from scanned PDF invoices in Python and write validated records into PostgreSQL.",
            category="Data Engineering",
            required_skills=["Python", "FastAPI", "PostgreSQL", "Docker", "REST API"],
            budget_min=1800.0,
            budget_max=3200.0,
            budget_type="fixed",
            duration="4 weeks",
            experience_level="Senior",
            work_mode="Remote",
            status="open",
            is_demo=True,
        )
        db.add_all([proj1, proj2, proj3, proj4])
        db.flush()

        db.add_all(
            [
                ProjectProposal(project_id=proj1.id, freelancer_id=kavya.id, cover_letter="Delivered 3 similar RAG and FastAPI + React MVPs in the past year. Available 30 hrs/week starting Monday.", proposed_rate=45.0, estimated_duration="6 weeks", status="shortlisted", match_score=93.4, match_explanation={"explanation": ["100% overlap on React, TypeScript, Python, FastAPI, PostgreSQL, LLM."]}),
                ProjectProposal(project_id=proj2.id, freelancer_id=devansh.id, cover_letter="Built churn & early-warning Scikit-learn pipelines with calibration reports and FastAPI endpoints.", proposed_rate=1950.0, estimated_duration="4 weeks", status="pending", match_score=91.2, match_explanation={"explanation": ["Matches Python, Scikit-learn, Pandas, Feature Engineering, Model Evaluation."]}),
                ProjectProposal(project_id=proj3.id, freelancer_id=ishita.id, cover_letter="Shipped a 40-component accessible React + Tailwind library recently; happy to share live Storybook.", proposed_rate=42.0, estimated_duration="5 weeks", status="invited", match_score=95.0, match_explanation={"explanation": ["Exact match on React, TypeScript, Tailwind CSS, Figma, UI/UX Design."]}),
            ]
        )

    # ---------- EMPLOYER HIRING REQUIREMENTS & CANDIDATE PIPELINE ----------
    if db.query(HiringRequirement).count() == 0:
        req1 = HiringRequirement(
            employer_id=vikram.id,
            company_name="OrbitStack Systems (Sample)",
            title="Applied AI & Backend Engineer",
            description="Engineer comfortable with Python, FastAPI, PostgreSQL, and ML/LLM pipelines for enterprise search.",
            required_qualifications=["B.Tech / M.Tech in Computer Science or AI"],
            required_skills=["Python", "FastAPI", "PostgreSQL", "Scikit-learn", "LLM"],
            preferred_skills=["React", "TypeScript", "Docker", "RAG"],
            experience_level="Mid",
            min_experience_years=1.5,
            location="Bengaluru / Remote",
            work_mode="Hybrid",
            salary_range="INR 18L - 30L / yr",
            status="active",
            is_demo=True,
        )
        req2 = HiringRequirement(
            employer_id=vikram.id,
            company_name="OrbitStack Systems (Sample)",
            title="Python & ML Summer Intern",
            description="Summer internship working with our data engineering team on feature pipelines and FastAPI tooling.",
            required_qualifications=["Pursuing B.Tech / B.E. in CS or IT"],
            required_skills=["Python", "SQL", "Pandas", "Git"],
            preferred_skills=["FastAPI", "NumPy", "Scikit-learn"],
            experience_level="Intern / Entry",
            min_experience_years=0.0,
            location="Bengaluru",
            work_mode="Hybrid",
            salary_range="INR 35,000 / month",
            status="active",
            is_demo=True,
        )
        req3 = HiringRequirement(
            employer_id=neha.id,
            company_name="PayBridge FinTech (Sample)",
            title="Senior Platform & Kubernetes Engineer",
            description="Own container orchestration, AWS security hardening, and high-availability PostgreSQL clusters.",
            required_qualifications=["B.E. / B.Tech in CS or equivalent experience"],
            required_skills=["Docker", "Kubernetes", "AWS", "PostgreSQL", "Linux", "CI/CD"],
            preferred_skills=["Go", "Python", "Redis"],
            experience_level="Mid / Senior",
            min_experience_years=2.0,
            location="Bengaluru / Mumbai",
            work_mode="Hybrid",
            salary_range="INR 22L - 32L / yr",
            status="active",
            is_demo=True,
        )
        req4 = HiringRequirement(
            employer_id=neha.id,
            company_name="PayBridge FinTech (Sample)",
            title="Frontend & Analytics Engineer (React + SQL)",
            description="Build merchant settlement dashboards in React & TypeScript backed by PostgreSQL analytics queries.",
            required_qualifications=["B.E. / B.Tech in CS or IT"],
            required_skills=["React", "TypeScript", "SQL", "PostgreSQL", "Tailwind CSS"],
            preferred_skills=["Python", "Figma", "Data Visualization"],
            experience_level="Entry / Mid",
            min_experience_years=0.5,
            location="Mumbai / Remote",
            work_mode="Hybrid",
            salary_range="INR 14L - 22L / yr",
            status="active",
            is_demo=True,
        )
        db.add_all([req1, req2, req3, req4])
        db.flush()

        db.add_all(
            [
                SavedCandidate(employer_id=vikram.id, candidate_user_id=meera.id, requirement_id=req1.id, stage="interview", notes="Strong RAG latency benchmarks; scheduled system design interview.", match_score=91.6, match_explanation={"explanation": ["Matches all 5 core skills and 4 preferred skills."]}),
                SavedCandidate(employer_id=vikram.id, candidate_user_id=aarav.id, requirement_id=req2.id, stage="shortlisted", notes="Solid Python + FastAPI internship background.", match_score=88.4, match_explanation={"explanation": ["Strong match for Python, SQL, Pandas, FastAPI, Git."]}),
                SavedCandidate(employer_id=neha.id, candidate_user_id=siddharth.id, requirement_id=req3.id, stage="offer", notes="Passed Kubernetes & Postgres troubleshooting loop.", match_score=94.2, match_explanation={"explanation": ["Exact stack alignment across Docker, Kubernetes, AWS, PostgreSQL, Go."]}),
                SavedCandidate(employer_id=neha.id, candidate_user_id=rohan.id, requirement_id=req4.id, stage="shortlisted", notes="Strong SQL & Postgres BI background for merchant analytics.", match_score=78.5, match_explanation={"explanation": ["Strong SQL, PostgreSQL, Python, Data Visualization."]}),
                SavedCandidate(employer_id=neha.id, candidate_user_id=ananya.id, requirement_id=req4.id, stage="interview", notes="Impressive React + TypeScript UI portfolio.", match_score=81.0, match_explanation={"explanation": ["Matches React, TypeScript, Tailwind CSS, Figma."]}),
            ]
        )

    db.commit()

    # ---------- HONEST GENIFFY SEED SYNC (ONLY IF KEY IS CONFIGURED, ELSE AUDIT NOTE) ----------
    if db.query(MemoryActivityLog).count() == 0:
        all_demo_users = [aarav, ananya, meera, rohan, siddharth, kavya, devansh, ishita, sara, kabir, vikram, neha]
        if is_geniffy_configured():
            for u in all_demo_users:
                prof = db.query(UserProfile).filter(UserProfile.user_id == u.id).first()
                remember(
                    db,
                    u.id,
                    f"Initial profile for {u.full_name} ({u.role}): {prof.headline if prof else ''}. Skills/Stack: {', '.join((prof.technical_skills if prof else []) or [])}.",
                    topic="seed_profile",
                )
        else:
            for u in all_demo_users:
                prof = db.query(UserProfile).filter(UserProfile.user_id == u.id).first()
                db.add(
                    MemoryActivityLog(
                        user_id=u.id,
                        geniffy_space=f"talentorbit_user_{u.id}",
                        operation="seed_snapshot",
                        topic="profile_ready",
                        summary=f"Local profile loaded for {u.full_name} ({u.role}). Stack: {', '.join((prof.technical_skills if prof else []) or [])}.",
                        status="unconfigured",
                        error_message="Set GENIFFY_API_KEY in .env to sync this user's space to Geniffy Cloud.",
                    )
                )
            db.commit()
