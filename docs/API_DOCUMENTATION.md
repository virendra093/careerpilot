# CareerPilot REST API Documentation

Base URL: `/api`  
All responses follow `{ "success": boolean, "message": string, "data": object }`.

Protected endpoints require `Authorization: Bearer <jwt_token>`.

## Health & Public Endpoints

- `GET /api/health` — Returns `{ ok: true, database: { configured, connected, engine, message } }`.
- `POST /api/public/contact` — Validates `{ name, email, subject, message }` and stores contact inquiry.

## Authentication

- `POST /api/auth/register` — Body: `{ fullName, email, password }`. Returns `{ token, user }`.
- `POST /api/auth/login` — Body: `{ email, password }`. Returns `{ token, user }`.
- `GET /api/auth/me` — (Protected) Returns current user summary.

## Profile & Skills

- `GET /api/profile` — Returns `{ profile, completionPercentage }`.
- `PUT /api/profile` — Updates candidate profile fields and returns updated `completionPercentage`.
- `GET /api/skills/catalog?q=&category=` — Searches master skills catalog.
- `GET /api/skills` — Lists authenticated candidate's skills.
- `POST /api/skills` — Adds catalog or custom skill (`{ skill_id | name, category, proficiency_level, years_experience }`).
- `PUT /api/skills/:id` — Updates proficiency or years of experience.
- `DELETE /api/skills/:id` — Removes skill from candidate profile.

## Jobs & Eligibility Analyzer

- `GET /api/jobs` — Supports `keyword`, `title`, `company`, `location`, `technology`, `maxExperienceMonths`, `minSalary`, `workMode`, `employmentType`, `datePosted`, `fresherFriendly`.
- `POST /api/jobs/parse-jd` — Extracts structured fields from `{ rawText }`.
- `POST /api/jobs` — Creates job record (checks duplicates unless `allowDuplicate: true`).
- `GET /api/jobs/:id` — Returns job details and linked skills.
- `PUT /api/jobs/:id` — Updates user-owned job record.
- `DELETE /api/jobs/:id` — Deletes user-owned job record.
- `POST /api/jobs/:id/analyze` — Runs 50/25/15/10 Fresher Eligibility Analyzer and Job Risk Verification.

## Saved Jobs

- `GET /api/saved-jobs`
- `POST /api/saved-jobs` — Body: `{ job_id, notes }`
- `DELETE /api/saved-jobs/:id`

## Applications

- `GET /api/applications?status=&search=`
- `POST /api/applications`
- `GET /api/applications/:id` — Returns `{ application, events, rejectionDetail }`.
- `PUT /api/applications/:id` — Updates status/notes/rejection reason transactionally.
- `DELETE /api/applications/:id`

## Resumes

- `GET /api/resumes`
- `POST /api/resumes/upload` — Multipart `resume` (.pdf or .docx, max 5 MB).
- `PUT /api/resumes/:id` — Rename, edit category/description, or set default.
- `GET /api/resumes/:id/download` — Authenticated owner-only file download.
- `DELETE /api/resumes/:id`

## AI Career Assistant

- `GET /api/ai/sample-format`
- `GET /api/ai/analyses`
- `POST /api/ai/generate-prompt` — Body: `{ job_id, application_id?, resume_id? }`.
- `POST /api/ai/import-analysis` — Validates JSON structure with Zod and stores analysis.

## Reminders, Interviews, Notifications & Analytics

- `GET /api/reminders`, `POST /api/reminders`, `PUT /api/reminders/:id`, `DELETE /api/reminders/:id`
- `GET /api/interviews`, `POST /api/interviews`, `PUT /api/interviews/:id`, `DELETE /api/interviews/:id`
- `GET /api/notifications`, `PUT /api/notifications/:id/read`, `PUT /api/notifications/read-all`
- `GET /api/analytics/dashboard`, `GET /api/analytics/applications`, `GET /api/analytics/skills`
