# CareerPilot Database Design (MySQL 8)

Schema file: `database/schema.sql`  
Seed file: `database/seed.sql`

## Entity Overview (16 Core Tables + Contact Inquiries)

1. **`users`**: Core authentication table (`id`, `email` UNIQUE, `password_hash`, `role` ENUM `candidate|admin|coordinator`, `is_active`, timestamps).
2. **`candidate_profiles`**: 1:1 with `users` via `user_id` UNIQUE FK (`ON DELETE CASCADE`). Stores contact info, academic credentials, `experience_months`, `is_fresher`, preferences, social links, and summary.
3. **`skills`**: Normalized skill catalog (`id`, `name` UNIQUE, `category` ENUM, `is_custom`).
4. **`candidate_skills`**: M:N join between `users` and `skills` with `UNIQUE(user_id, skill_id)`, `proficiency_level`, and `years_experience`.
5. **`companies`**: Normalized company records (`normalized_name` UNIQUE, `website`, `industry`, `headquarters`, `is_demo`).
6. **`jobs`**: Job postings (`user_id` nullable for future admin/shared jobs, `company_id` FK `ON DELETE SET NULL`, experience window in months, education/graduation window, work mode, salary disclosure flags, risk flags, `is_demo`).
7. **`job_skills`**: M:N join between `jobs` and `skills` (`requirement_type`: `required` or `preferred`).
8. **`saved_jobs`**: Candidate bookmarks (`UNIQUE(user_id, job_id)`).
9. **`resumes`**: Private resume metadata (`user_id` FK, `stored_filename`, `mime_type`, `file_size_bytes`, `role_category`, `is_default`).
10. **`applications`**: Candidate application pipeline (`user_id` FK, optional `job_id` and `resume_id` FKs `ON DELETE SET NULL`, 10-stage `status` ENUM, follow-up date, notes).
11. **`application_events`**: Immutable audit log of application status transitions (`application_id` FK `ON DELETE CASCADE`, `from_status`, `to_status`, `note`).
12. **`rejection_reasons`**: Categorized post-rejection records (`UNIQUE(application_id)`, `category`, `details`).
13. **`reminders`**: Scheduled follow-ups and deadlines (`user_id` FK, optional `application_id` and `job_id`, `reminder_type`, `priority`, `is_completed`).
14. **`ai_analysis`**: Stored Claude.ai prompt, raw JSON response, and validated `JSON` column (`parsed_analysis_json`).
15. **`interview_details`**: Interview schedule and outcomes (`interview_round`, `interview_date`, `interview_mode`, `outcome`, `feedback`).
16. **`notifications`**: User-scoped dashboard notification feed (`is_read`, `type`, related entity reference).

## Key Constraints & Indexes

- **Ownership Isolation**: Every user-owned table indexes `user_id` and cascades cleanly on user deletion.
- **Deduplication**: `idx_jobs_dedup (user_id, normalized_title, company_name(100))` supports fast duplicate detection when adding jobs.
- **Transactions**: User registration, job creation with skills, application creation/updates with `application_events` and `rejection_reasons`, and default resume toggling all run inside `withTransaction()`.
