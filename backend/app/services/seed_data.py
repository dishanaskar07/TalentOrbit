from sqlalchemy.orm import Session

from app.models import (
    FreelancerProject,
    HiringRequirement,
    JobListing,
    Resume,
    SkillGapAnalysis,
    User,
    UserProfile,
)
from app.services.security import hash_password


def seed_demo_data(db: Session) -> None:
    """Populate realistic clearly-labeled demo records if database is empty."""
    if db.query(User).count() > 0:
        return

    demo_pw = hash_password("TalentOrbitDemo123!")

    # 1. Demo Student / Job Seeker (Demo A)
    student = User(
        email="aarav.student@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Aarav Sharma",
        role="student",
        is_demo=True,
    )
    db.add(student)
    db.flush()

    db.add(
        UserProfile(
            user_id=student.id,
            headline="Final-Year B.Tech CS Student | Python, SQL & ML Enthusiast",
            bio="Building data-driven backend and machine learning projects. Seeking ML or Python Internships.",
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
            achievements=["Top 5 Finalist at Campus AI Hackathon", "Open-source contributor to FastAPI docs"],
            github_url="https://github.com/aarav-demo",
            linkedin_url="https://linkedin.com/in/aarav-demo",
            is_discoverable=True,
        )
    )

    db.add(
        Resume(
            user_id=student.id,
            title="Aarav Sharma — ML & Python Intern Resume",
            template_id="executive_navy",
            full_name="Aarav Sharma",
            email="aarav.student@talentorbit.demo",
            phone="+91-98765-43210",
            location="Bengaluru, India",
            career_objective="Computer Science undergraduate skilled in Python, SQL, and Pandas seeking a Machine Learning or Python Developer Internship to build production AI systems.",
            education=[{"degree": "B.Tech Computer Science", "institution": "NIT Karnataka", "graduation_year": "2027"}],
            technical_skills=["Python", "SQL", "Pandas", "NumPy", "FastAPI", "Git"],
            soft_skills=["Problem Solving", "Communication", "Collaboration"],
            projects=[
                {
                    "title": "Campus Placement Predictor",
                    "tech_stack": ["Python", "Pandas", "SQL", "FastAPI"],
                    "description": "Built a REST API and analytics pipeline processing 2,000+ student records to identify career readiness trends.",
                },
                {
                    "title": "Smart Expense Categorizer",
                    "tech_stack": ["Python", "SQL", "NLP"],
                    "description": "Developed an automated transaction classifier reducing manual tagging effort by 70%.",
                },
            ],
            certifications=["DeepLearning.AI Python for Data Science", "AWS Cloud Practitioner"],
            internships=[
                {
                    "role": "Backend Engineering Intern",
                    "company": "FinPulse Labs (Demo)",
                    "duration": "May 2026 - Jul 2026",
                    "description": "Engineered FastAPI microservices and PostgreSQL queries for analytics dashboards.",
                }
            ],
            achievements=["Top 5 Finalist at Campus AI Hackathon"],
            ats_score=84.0,
            is_primary=True,
        )
    )

    db.add(
        SkillGapAnalysis(
            user_id=student.id,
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
    )

    # 2. Additional Discoverable Candidates (for Employer Talent Finder Demo C)
    cand2 = User(
        email="meera.ml@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Meera Krishnan",
        role="job_seeker",
        is_demo=True,
    )
    db.add(cand2)
    db.flush()
    db.add(
        UserProfile(
            user_id=cand2.id,
            headline="Applied AI & Full-Stack Engineer | Python, PyTorch, React, PostgreSQL",
            bio="2+ years building RAG pipelines, FastAPI backends, and TypeScript SaaS interfaces.",
            location="Hyderabad, India",
            university="IIIT Hyderabad",
            degree="M.Tech in Artificial Intelligence",
            graduation_year="2024",
            experience_years=2.5,
            current_role="AI Software Engineer",
            target_role="AI Engineer",
            preferred_roles=["AI Engineer", "Machine Learning Engineer", "Full-Stack AI Developer"],
            preferred_locations=["Hyderabad", "Bengaluru", "Remote"],
            work_mode_preference="Remote",
            technical_skills=["Python", "PyTorch", "Scikit-learn", "FastAPI", "React", "TypeScript", "PostgreSQL", "LLM", "RAG", "Docker"],
            soft_skills=["System Design", "Mentorship", "Cross-functional Leadership"],
            certifications=["TensorFlow Developer Certificate", "Google Cloud Professional ML Engineer"],
            achievements=["Published workshop paper on efficient RAG retrieval"],
            is_discoverable=True,
        )
    )

    cand3 = User(
        email="rohan.data@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Rohan Verma",
        role="job_seeker",
        is_demo=True,
    )
    db.add(cand3)
    db.flush()
    db.add(
        UserProfile(
            user_id=cand3.id,
            headline="Data Analyst & BI Engineer | SQL, Python, Pandas, Power BI",
            bio="1.5 years turning product telemetry into actionable executive dashboards.",
            location="Pune, India",
            university="Pune Institute of Computer Technology",
            degree="B.E. in Information Technology",
            graduation_year="2024",
            experience_years=1.5,
            current_role="Junior Data Analyst",
            target_role="Data Analyst",
            preferred_roles=["Data Analyst", "Product Analyst"],
            preferred_locations=["Pune", "Mumbai", "Remote"],
            work_mode_preference="Hybrid",
            technical_skills=["SQL", "Python", "Pandas", "Power BI", "Statistics", "Data Visualization", "PostgreSQL"],
            soft_skills=["Storytelling", "Stakeholder Management"],
            certifications=["Google Data Analytics Professional Certificate"],
            achievements=["Reduced weekly reporting turnaround by 60%"],
            is_discoverable=True,
        )
    )

    # 3. Demo Freelancers (Demo B)
    freelancer1 = User(
        email="kavya.freelance@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Kavya Nair",
        role="freelancer",
        is_demo=True,
    )
    db.add(freelancer1)
    db.flush()
    db.add(
        UserProfile(
            user_id=freelancer1.id,
            headline="Senior Full-Stack & AI SaaS Freelancer | React, TypeScript, FastAPI, LLM",
            bio="Shipped 14+ production web apps and AI copilots for early-stage US & Indian startups.",
            location="Remote (Bengaluru)",
            degree="B.Tech Computer Science",
            experience_years=4.0,
            technical_skills=["React", "TypeScript", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "LLM", "RAG", "Docker"],
            soft_skills=["Product Thinking", "Async Communication"],
            portfolio_url="https://kavyanair.dev",
            hourly_rate=45.0,
            availability="Available (30 hrs/week)",
            preferred_categories=["Full-Stack & AI", "LLM Copilots", "SaaS MVP"],
            portfolio_projects=[
                {
                    "title": "PulseDocs AI Copilot",
                    "description": "Built a multi-tenant RAG workspace with FastAPI, pgvector, and React + Tailwind.",
                    "tech_stack": ["React", "TypeScript", "FastAPI", "PostgreSQL", "LLM"],
                },
                {
                    "title": "FinTrack Analytics Portal",
                    "description": "Designed a real-time Recharts & Stripe billing dashboard for 5k monthly users.",
                    "tech_stack": ["React", "Tailwind CSS", "Python", "PostgreSQL"],
                },
            ],
            is_discoverable=True,
        )
    )

    freelancer2 = User(
        email="dev.mlfreelance@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Devansh Patel",
        role="freelancer",
        is_demo=True,
    )
    db.add(freelancer2)
    db.flush()
    db.add(
        UserProfile(
            user_id=freelancer2.id,
            headline="MLOps & Predictive Analytics Specialist | Python, Scikit-learn, PyTorch, AWS",
            bio="Specializing in churn prediction, recommendation engines, and scalable inference APIs.",
            location="Remote (Ahmedabad)",
            degree="M.Sc. Data Science",
            experience_years=3.0,
            technical_skills=["Python", "Scikit-learn", "PyTorch", "Pandas", "Feature Engineering", "Model Evaluation", "FastAPI", "AWS", "Docker"],
            soft_skills=["Analytical Rigor", "Clear Documentation"],
            hourly_rate=38.0,
            availability="Available (25 hrs/week)",
            preferred_categories=["Machine Learning", "Data Engineering", "Full-Stack & AI"],
            portfolio_projects=[
                {
                    "title": "E-Commerce Churn & LTV Engine",
                    "description": "Delivered gradient-boosted churn scoring with FastAPI batch endpoints.",
                    "tech_stack": ["Python", "Scikit-learn", "Pandas", "FastAPI"],
                }
            ],
            is_discoverable=True,
        )
    )

    # 4. Demo Client (Demo B)
    client = User(
        email="sara.client@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Sara Deshmukh",
        role="client",
        is_demo=True,
    )
    db.add(client)
    db.flush()
    db.add(
        UserProfile(
            user_id=client.id,
            headline="Founder @ NovaFlow Studio",
            bio="Building workflow automation products and seeking vetted AI & full-stack freelancers.",
            location="Mumbai, India",
            company_name="NovaFlow Studio (Demo)",
            industry="B2B SaaS",
            budget_preference="$1,500 - $4,000 fixed / $35-$55 hourly",
            preferred_categories=["Full-Stack & AI", "LLM Copilots"],
        )
    )

    db.add_all(
        [
            FreelancerProject(
                client_id=client.id,
                title="AI Recruitment Screening Copilot MVP",
                description="Looking for a full-stack AI engineer to build a FastAPI + React + TypeScript candidate screening MVP with resume parsing and PostgreSQL persistence.",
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
            ),
            FreelancerProject(
                client_id=client.id,
                title="Predictive Student Dropout & Skill Analytics Model",
                description="Need an ML freelancer to engineer features, train Scikit-learn models, and expose evaluation metrics via a Python API.",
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
            ),
        ]
    )

    # 5. Demo Employer (Demo C)
    employer = User(
        email="vikram.employer@talentorbit.demo",
        hashed_password=demo_pw,
        full_name="Vikram Mehta",
        role="employer",
        is_demo=True,
    )
    db.add(employer)
    db.flush()
    db.add(
        UserProfile(
            user_id=employer.id,
            headline="VP of Engineering @ OrbitStack AI",
            bio="Hiring ambitious engineers, ML interns, and analysts for our product engineering teams.",
            location="Bengaluru, India",
            company_name="OrbitStack AI (Demo)",
            company_size="50-200",
            industry="Enterprise AI",
        )
    )

    db.add(
        HiringRequirement(
            employer_id=employer.id,
            company_name="OrbitStack AI (Demo)",
            title="Applied AI & Backend Engineer",
            description="Seeking an engineer comfortable with Python, FastAPI, PostgreSQL, and ML/LLM pipelines to build scalable talent intelligence services.",
            required_qualifications=["B.Tech / M.Tech in Computer Science or AI"],
            required_skills=["Python", "FastAPI", "PostgreSQL", "Scikit-learn", "LLM"],
            preferred_skills=["React", "TypeScript", "Docker", "RAG"],
            experience_level="Mid",
            min_experience_years=1.5,
            location="Bengaluru / Remote",
            work_mode="Hybrid",
            salary_range="$25k - $45k / INR 18L - 30L",
            status="active",
            is_demo=True,
        )
    )

    # 6. Demo Job & Internship Listings across platforms (clearly flagged is_demo=True)
    demo_jobs = [
        JobListing(
            title="Python Developer Intern",
            company="CloudPulse Systems (Demo)",
            location="Bengaluru, India",
            work_mode="Hybrid",
            job_type="internship",
            description="Join our backend platform team to build FastAPI microservices, write clean SQL queries, and automate data ingestion pipelines in Python.",
            required_skills=["Python", "FastAPI", "SQL", "Git", "REST API"],
            experience_required="0-1 years (Students welcome)",
            min_experience_years=0.0,
            education_required="Pursuing B.Tech / B.E. in CS or IT",
            salary_or_stipend="INR 35,000 / month",
            source_platform="Internshala (Demo Listing)",
            apply_url="https://internshala.com/internships/python-internship/",
            posted_at="2026-12-15",
            is_demo=True,
            external_id="demo_internshala_py_1",
        ),
        JobListing(
            title="Machine Learning Intern",
            company="NeuralGrid Labs (Demo)",
            location="Remote",
            work_mode="Remote",
            job_type="internship",
            description="Work on tabular ML models, feature engineering, Scikit-learn evaluation pipelines, and Pandas data preprocessing for career intelligence.",
            required_skills=["Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "Feature Engineering", "Model Evaluation"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="B.Tech / M.Sc. in CS, AI, or Data Science",
            salary_or_stipend="INR 40,000 / month",
            source_platform="LinkedIn (Demo Listing)",
            apply_url="https://www.linkedin.com/jobs/search/?keywords=Machine+Learning+Intern",
            posted_at="2026-12-16",
            is_demo=True,
            external_id="demo_linkedin_ml_1",
        ),
        JobListing(
            title="Data Analyst Intern",
            company="MetricFlow Commerce (Demo)",
            location="Hyderabad, India",
            work_mode="Hybrid",
            job_type="internship",
            description="Analyze funnel conversion, write analytical SQL queries, build Pandas notebooks, and surface product KPIs.",
            required_skills=["SQL", "Python", "Pandas", "Statistics", "Data Visualization"],
            experience_required="0-1 years",
            min_experience_years=0.0,
            education_required="Bachelor's degree in STEM / Analytics",
            salary_or_stipend="INR 28,000 / month",
            source_platform="Naukri (Demo Listing)",
            apply_url="https://www.naukri.com/data-analyst-intern-jobs",
            posted_at="2026-12-14",
            is_demo=True,
            external_id="demo_naukri_da_1",
        ),
        JobListing(
            title="Full-Stack AI Engineer (React + FastAPI)",
            company="VectorForge Startup (Demo)",
            location="Remote",
            work_mode="Remote",
            job_type="job",
            description="Early-stage startup hiring a full-stack builder proficient in TypeScript, React, Tailwind CSS, Python, FastAPI, PostgreSQL, and LLM APIs.",
            required_skills=["React", "TypeScript", "Tailwind CSS", "Python", "FastAPI", "PostgreSQL", "LLM"],
            experience_required="1-3 years",
            min_experience_years=1.0,
            education_required="Bachelor's in CS or equivalent portfolio",
            salary_or_stipend="$65,000 - $90,000 / yr",
            source_platform="Wellfound (Demo Listing)",
            apply_url="https://wellfound.com/jobs",
            posted_at="2026-12-16",
            is_demo=True,
            external_id="demo_wellfound_fs_1",
        ),
        JobListing(
            title="Junior Backend Python Engineer",
            company="FinScale Technologies (Demo)",
            location="Pune, India",
            work_mode="On-site",
            job_type="job",
            description="Build resilient REST APIs with Python, FastAPI, SQLAlchemy, PostgreSQL, and Docker in a fintech environment.",
            required_skills=["Python", "FastAPI", "PostgreSQL", "SQLAlchemy", "Docker", "REST API"],
            experience_required="1-2 years",
            min_experience_years=1.0,
            education_required="B.Tech / B.E. in CS",
            salary_or_stipend="INR 12L - 16L / yr",
            source_platform="Indeed (Demo Listing)",
            apply_url="https://www.indeed.com/jobs?q=Python+Backend+Engineer",
            posted_at="2026-12-12",
            is_demo=True,
            external_id="demo_indeed_py_1",
        ),
    ]
    db.add_all(demo_jobs)
    db.commit()
