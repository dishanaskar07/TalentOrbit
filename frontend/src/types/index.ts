export type UserRole = 'student' | 'job_seeker' | 'freelancer' | 'client' | 'employer';

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  is_demo?: boolean;
  created_at: string;
}

export interface PortfolioProject {
  title: string;
  description: string;
  tech_stack: string[];
  url?: string;
}

export interface UserProfile {
  id: number;
  user_id: number;
  headline: string;
  bio: string;
  location: string;
  phone: string;
  university: string;
  degree: string;
  graduation_year: string;
  experience_years: number;
  current_role: string;
  target_role: string;
  preferred_roles: string[];
  preferred_locations: string[];
  work_mode_preference: string;
  technical_skills: string[];
  soft_skills: string[];
  certifications: string[];
  achievements: string[];
  portfolio_url: string;
  github_url: string;
  linkedin_url: string;
  portfolio_projects: PortfolioProject[];
  hourly_rate: number;
  availability: string;
  preferred_categories: string[];
  company_name: string;
  company_website: string;
  company_size: string;
  industry: string;
  budget_preference: string;
  is_discoverable: boolean;
}

export interface ResumeRecord {
  id: number;
  user_id: number;
  title: string;
  template_id: 'executive_navy' | 'modern_linear' | 'ats_classic';
  full_name: string;
  email: string;
  phone: string;
  location: string;
  career_objective: string;
  education: Array<{ degree: string; institution: string; graduation_year: string }>;
  technical_skills: string[];
  soft_skills: string[];
  projects: Array<{ title: string; tech_stack: string[]; description: string }>;
  certifications: string[];
  work_experience: Array<{ role: string; company: string; duration: string; description: string }>;
  internships: Array<{ role: string; company: string; duration: string; description: string }>;
  achievements: string[];
  raw_extracted_text: string;
  ats_score: number;
  ai_feedback: Record<string, any>;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface Opportunity {
  id: number | null;
  external_id?: string;
  title: string;
  company: string;
  location: string;
  work_mode: string;
  job_type: string;
  description: string;
  required_skills: string[];
  experience_required: string;
  education_required: string;
  salary_or_stipend: string;
  source_platform: string;
  apply_url: string;
  posted_at: string;
  is_demo: boolean;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  breakdown: Record<string, number>;
  explanation: string[];
}

export interface ApplicationItem {
  id: number;
  job_id: number | null;
  target_title: string;
  target_company: string;
  source_platform: string;
  apply_url: string;
  status: 'saved' | 'applied' | 'interviewing' | 'offer' | 'rejected';
  notes: string;
  match_score: number;
  applied_at: string;
  updated_at: string;
}

export interface FreelancerProject {
  id: number;
  client_id: number;
  title: string;
  description: string;
  category: string;
  required_skills: string[];
  budget_min: number;
  budget_max: number;
  budget_type: 'fixed' | 'hourly';
  duration: string;
  experience_level: string;
  work_mode: string;
  status: string;
  is_demo: boolean;
  match_score?: number;
  matched_skills?: string[];
  missing_skills?: string[];
  explanation?: string[];
  breakdown?: Record<string, number>;
}

export interface RankedFreelancer {
  user_id: number;
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  experience_years: number;
  hourly_rate: number;
  availability: string;
  technical_skills: string[];
  preferred_categories: string[];
  portfolio_url: string;
  portfolio_projects: PortfolioProject[];
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  breakdown: Record<string, number>;
  explanation: string[];
}

export interface HiringRequirement {
  id: number;
  employer_id: number;
  company_name: string;
  title: string;
  description: string;
  required_qualifications: string[];
  required_skills: string[];
  preferred_skills: string[];
  experience_level: string;
  min_experience_years: number;
  location: string;
  work_mode: string;
  salary_range: string;
  status: string;
  is_demo: boolean;
}

export interface RankedCandidate {
  user_id: number;
  full_name: string;
  role: string;
  headline: string;
  location: string;
  degree: string;
  university: string;
  experience_years: number;
  technical_skills: string[];
  certifications: string[];
  achievements: string[];
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  breakdown: Record<string, number>;
  explanation: string[];
}

export interface SkillRoadmapItem {
  skill: string;
  priority: string;
  status: 'completed' | 'pending';
  estimated_hours: number;
  resources: string[];
}

export interface SkillGapData {
  id: number;
  target_role: string;
  current_skills: string[];
  required_skills: string[];
  missing_skills: string[];
  completed_skills: string[];
  roadmap: SkillRoadmapItem[];
  readiness_score: number;
  updated_at: string;
}

export interface MemoryActivity {
  id: number;
  geniffy_space: string;
  operation: string;
  topic: string;
  summary: string;
  status: 'synced' | 'failed' | 'unconfigured';
  geniffy_record_id: string;
  error_message: string;
  response_preview: string;
  created_at: string;
}
