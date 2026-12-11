-- CareerPilot MySQL 8 & TiDB Cloud Relational Database Schema
-- Charset: utf8mb4 for full Unicode support
-- Compatible with MySQL 8.0+ and TiDB Cloud Serverless / Dedicated


CREATE DATABASE IF NOT EXISTS careerpilot
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE careerpilot;

-- 1. Users (supports future roles: admin, coordinator without schema rewrite)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('candidate', 'admin', 'coordinator') NOT NULL DEFAULT 'candidate',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Candidate Profiles (1:1 with users)
CREATE TABLE IF NOT EXISTS candidate_profiles (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  full_name VARCHAR(150) NOT NULL DEFAULT '',
  phone VARCHAR(40) NULL,
  city VARCHAR(100) NULL,
  state VARCHAR(100) NULL,
  country VARCHAR(100) NULL,
  preferred_locations VARCHAR(500) NULL,
  graduation_degree VARCHAR(120) NULL,
  branch VARCHAR(120) NULL,
  college_name VARCHAR(200) NULL,
  graduation_year SMALLINT UNSIGNED NULL,
  cgpa_percentage VARCHAR(30) NULL,
  experience_months INT UNSIGNED NOT NULL DEFAULT 0,
  is_fresher TINYINT(1) NOT NULL DEFAULT 1,
  preferred_roles VARCHAR(500) NULL,
  preferred_employment_type ENUM('Full-time', 'Internship', 'Part-time', 'Contract') NULL,
  work_mode ENUM('On-site', 'Hybrid', 'Remote', 'Any') NULL,
  expected_salary VARCHAR(80) NULL,
  linkedin_url VARCHAR(500) NULL,
  github_url VARCHAR(500) NULL,
  portfolio_url VARCHAR(500) NULL,
  summary TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_candidate_profiles_user (user_id),
  CONSTRAINT fk_candidate_profiles_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Skills Master Catalog
CREATE TABLE IF NOT EXISTS skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category ENUM(
    'Programming Languages',
    'Frontend',
    'Backend',
    'Database',
    'Frameworks',
    'Testing',
    'Cloud and DevOps',
    'Tools',
    'Soft Skills'
  ) NOT NULL DEFAULT 'Tools',
  is_custom TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_skills_name (name),
  KEY idx_skills_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Candidate Skills (M:N between users and skills)
CREATE TABLE IF NOT EXISTS candidate_skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  proficiency_level ENUM('Beginner', 'Intermediate', 'Advanced', 'Expert') NOT NULL DEFAULT 'Beginner',
  years_experience DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_candidate_skill (user_id, skill_id),
  KEY idx_candidate_skills_user (user_id),
  CONSTRAINT fk_candidate_skills_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_candidate_skills_skill
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Companies
CREATE TABLE IF NOT EXISTS companies (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  normalized_name VARCHAR(200) NOT NULL,
  website VARCHAR(500) NULL,
  industry VARCHAR(120) NULL,
  headquarters VARCHAR(150) NULL,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_companies_normalized_name (normalized_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Jobs
CREATE TABLE IF NOT EXISTS jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NULL,
  company_id BIGINT UNSIGNED NULL,
  company_name VARCHAR(200) NOT NULL,
  company_website VARCHAR(500) NULL,
  recruiter_info VARCHAR(255) NULL,
  title VARCHAR(200) NOT NULL,
  normalized_title VARCHAR(200) NOT NULL,
  location VARCHAR(150) NULL,
  min_experience_months INT UNSIGNED NULL,
  max_experience_months INT UNSIGNED NULL,
  experience_text VARCHAR(120) NULL,
  education_requirement VARCHAR(200) NULL,
  graduation_year_min SMALLINT UNSIGNED NULL,
  graduation_year_max SMALLINT UNSIGNED NULL,
  employment_type ENUM('Full-time', 'Internship', 'Part-time', 'Contract') NOT NULL DEFAULT 'Full-time',
  work_mode ENUM('On-site', 'Hybrid', 'Remote', 'Unspecified') NOT NULL DEFAULT 'Unspecified',
  salary_min DECIMAL(12,2) NULL,
  salary_max DECIMAL(12,2) NULL,
  salary_currency VARCHAR(10) NULL DEFAULT 'INR',
  salary_disclosed TINYINT(1) NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  apply_url VARCHAR(600) NULL,
  job_source ENUM('manual', 'imported', 'admin', 'external_link') NOT NULL DEFAULT 'manual',
  posted_date DATE NULL,
  application_deadline DATE NULL,
  fresher_friendly TINYINT(1) NULL,
  asks_for_payment TINYINT(1) NOT NULL DEFAULT 0,
  asks_sensitive_info TINYINT(1) NOT NULL DEFAULT 0,
  is_demo TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_jobs_user (user_id),
  KEY idx_jobs_company (company_id),
  KEY idx_jobs_dedup (user_id, normalized_title, company_name(100)),
  KEY idx_jobs_work_mode (work_mode),
  KEY idx_jobs_employment_type (employment_type),
  KEY idx_jobs_posted_date (posted_date),
  CONSTRAINT fk_jobs_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_jobs_company
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Job Skills (M:N between jobs and skills)
CREATE TABLE IF NOT EXISTS job_skills (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  job_id BIGINT UNSIGNED NOT NULL,
  skill_id BIGINT UNSIGNED NOT NULL,
  requirement_type ENUM('required', 'preferred') NOT NULL DEFAULT 'required',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_job_skill (job_id, skill_id),
  KEY idx_job_skills_job (job_id),
  KEY idx_job_skills_skill (skill_id),
  CONSTRAINT fk_job_skills_job
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_job_skills_skill
    FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Saved Jobs
CREATE TABLE IF NOT EXISTS saved_jobs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NOT NULL,
  notes VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_saved_jobs_user_job (user_id, job_id),
  KEY idx_saved_jobs_user (user_id),
  CONSTRAINT fk_saved_jobs_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_saved_jobs_job
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Resumes
CREATE TABLE IF NOT EXISTS resumes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  original_filename VARCHAR(255) NOT NULL,
  stored_filename VARCHAR(255) NOT NULL,
  mime_type VARCHAR(150) NOT NULL,
  file_size_bytes INT UNSIGNED NOT NULL,
  role_category VARCHAR(120) NOT NULL DEFAULT 'General Software Engineering',
  description VARCHAR(500) NULL,
  is_default TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_resumes_user (user_id),
  CONSTRAINT fk_resumes_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Applications
CREATE TABLE IF NOT EXISTS applications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NULL,
  resume_id BIGINT UNSIGNED NULL,
  company_name VARCHAR(200) NOT NULL,
  position_title VARCHAR(200) NOT NULL,
  application_date DATE NOT NULL,
  status ENUM(
    'Interested',
    'Shortlisted',
    'Ready to Apply',
    'Applied',
    'Assessment',
    'Technical Interview',
    'HR Interview',
    'Offer',
    'Rejected',
    'Withdrawn'
  ) NOT NULL DEFAULT 'Interested',
  job_source VARCHAR(100) NULL,
  recruiter_contact VARCHAR(255) NULL,
  expected_salary VARCHAR(80) NULL,
  follow_up_date DATE NULL,
  notes TEXT NULL,
  rejection_reason VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_applications_user (user_id),
  KEY idx_applications_status (user_id, status),
  KEY idx_applications_date (application_date),
  CONSTRAINT fk_applications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_applications_job
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE SET NULL,
  CONSTRAINT fk_applications_resume
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Application Events (Status History)
CREATE TABLE IF NOT EXISTS application_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  from_status VARCHAR(60) NULL,
  to_status VARCHAR(60) NOT NULL,
  note VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_application_events_app (application_id),
  KEY idx_application_events_user (user_id),
  CONSTRAINT fk_application_events_app
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  CONSTRAINT fk_application_events_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Rejection Reasons
CREATE TABLE IF NOT EXISTS rejection_reasons (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  application_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  category VARCHAR(120) NOT NULL,
  details TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_rejection_reason_app (application_id),
  KEY idx_rejection_reasons_user (user_id),
  CONSTRAINT fk_rejection_reasons_app
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE,
  CONSTRAINT fk_rejection_reasons_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Reminders
CREATE TABLE IF NOT EXISTS reminders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  application_id BIGINT UNSIGNED NULL,
  job_id BIGINT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT NULL,
  reminder_type ENUM(
    'Application follow-up',
    'Recruiter contact',
    'Assessment deadline',
    'Interview preparation',
    'Resume improvement',
    'Skill learning',
    'Job application deadline'
  ) NOT NULL DEFAULT 'Application follow-up',
  reminder_date DATE NOT NULL,
  reminder_time TIME NULL,
  priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  is_completed TINYINT(1) NOT NULL DEFAULT 0,
  completed_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_reminders_user_date (user_id, reminder_date),
  CONSTRAINT fk_reminders_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_reminders_app
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL,
  CONSTRAINT fk_reminders_job
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. AI Analysis (Claude Prompt & Structured JSON Importer)
CREATE TABLE IF NOT EXISTS ai_analysis (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  job_id BIGINT UNSIGNED NULL,
  application_id BIGINT UNSIGNED NULL,
  resume_id BIGINT UNSIGNED NULL,
  generated_prompt LONGTEXT NOT NULL,
  raw_response_json LONGTEXT NULL,
  parsed_analysis_json JSON NULL,
  compatibility_summary TEXT NULL,
  eligibility_assessment VARCHAR(120) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ai_analysis_user (user_id),
  KEY idx_ai_analysis_job (job_id),
  CONSTRAINT fk_ai_analysis_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ai_analysis_job
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE SET NULL,
  CONSTRAINT fk_ai_analysis_app
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL,
  CONSTRAINT fk_ai_analysis_resume
    FOREIGN KEY (resume_id) REFERENCES resumes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Interview Details
CREATE TABLE IF NOT EXISTS interview_details (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  application_id BIGINT UNSIGNED NULL,
  company_name VARCHAR(200) NOT NULL,
  position_title VARCHAR(200) NOT NULL,
  interview_round ENUM(
    'Aptitude',
    'Coding Assessment',
    'Technical Round',
    'Managerial Round',
    'HR Round',
    'Final Discussion'
  ) NOT NULL DEFAULT 'Technical Round',
  interview_date DATE NOT NULL,
  interview_time TIME NULL,
  interview_mode ENUM('Online', 'In-Person', 'Phone') NOT NULL DEFAULT 'Online',
  meeting_link_or_location VARCHAR(500) NULL,
  interviewer_details VARCHAR(255) NULL,
  preparation_notes TEXT NULL,
  outcome ENUM('Scheduled', 'Completed', 'Passed', 'Rejected', 'Rescheduled', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  feedback TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_interviews_user_date (user_id, interview_date),
  CONSTRAINT fk_interviews_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_interviews_app
    FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Notifications (In-app dashboard notification feed)
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(200) NOT NULL,
  message VARCHAR(500) NOT NULL,
  type ENUM('reminder', 'interview', 'application', 'system') NOT NULL DEFAULT 'system',
  related_entity_type VARCHAR(60) NULL,
  related_entity_id BIGINT UNSIGNED NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notifications_user_read (user_id, is_read),
  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optional Public Contact Inquiries Table
CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
