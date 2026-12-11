# CareerPilot — Feature Implementation Status Matrix

This matrix documents the exact implementation status of every module and capability in **CareerPilot** based strictly on the current codebase (`/src`, `/backend`, `/database`).

### Status Definitions
- **Implemented:** Fully built across frontend UI, backend REST API, validation, and MySQL schema.
- **Partially Implemented:** Core architecture, endpoint, or partial logic exists, but external configuration or remaining UI/integration work is required.
- **Planned Feature:** Designed in schema/architecture or roadmap (`DEVELOPMENT_PROGRESS.md`, `PricingPage.jsx`) but not yet built in UI/API.
- **Unavailable:** Not supported in the current version (explicitly stated so users do not expect non-existent behavior).

---

| Category | Feature / Capability | Status | Codebase Reality & Notes |
| :--- | :--- | :--- | :--- |
| **Authentication** | Candidate Registration & Login | **Implemented** | `POST /api/auth/register`, `POST /api/auth/login`, bcrypt (12 rounds), 7-day in-memory JWT Bearer token. |
| **Authentication** | Frontend UI Preview Mode (No DB) | **Implemented** | Accessible on `/login` & `/register`; returns honest empty states (`GET`) and `503` on writes. |
| **Authentication** | Self-Service Password Reset via Email | **Unavailable** | `/forgot-password` explicitly explains manual self-hosted `bcrypt` DB hash update; no SMTP mailer exists. |
| **Database** | MySQL 8 Relational Schema (16+1 Tables) | **Implemented** | Full foreign keys, unique keys, indexes, and transactional writes in `database/schema.sql`. |
| **Database** | TiDB Cloud MySQL Auto-TLS Support | **Implemented** | Auto-enables `TLSv1.2+` in `backend/config/db.js` for port `4000` or `*.tidbcloud.com`. |
| **Database** | Live Hosted MySQL Credentials | **Partially Implemented** | Requires user `.env` DB credentials; runs gracefully in disconnected/preview mode until configured. |
| **Profile & Skills** | Candidate Profile (22 fields) & 16-field Completion % | **Implemented** | `GET/PUT /api/profile` with `computeProfileCompletion`. |
| **Profile & Skills** | Standard Skill Catalog (34 seeded skills) & Custom Skills | **Implemented** | `GET /api/skills/catalog`, `GET/POST/PUT/DELETE /api/skills`. |
| **Jobs & Discovery** | Manual Job CRUD & Duplicate Detection | **Implemented** | `GET/POST/PUT/DELETE /api/jobs` with `409 POSSIBLE_DUPLICATE` warning and `Save Anyway` override. |
| **Jobs & Discovery** | 11-Criteria Job Search & Filtering | **Implemented** | Keyword, title, company, location, technology, max exp months, min salary, work mode, employment type, posted date, fresher-friendly. |
| **Jobs & Discovery** | Quick Import JD Field Extractor | **Partially Implemented** | `jdParserService.js` uses heuristic regex + skill catalog matching (not AI/NLP); unstated fields stay blank for user review. |
| **Jobs & Discovery** | Saved Jobs / Shortlist | **Implemented** | `GET/POST/DELETE /api/saved-jobs` plus **Saved Jobs** page with **Analyze** and **Prepare with AI** links. |
| **Jobs & Discovery** | Live External Job-Board Scraping / APIs | **Unavailable** | Deliberately omitted to respect third-party terms of service; users paste JDs or attach apply URLs. |
| **Eligibility & Risk** | Fresher Eligibility Analyzer (50/25/15/10 Formula) | **Implemented** | Evaluates Skills (50%), Experience (25%), Location (15%), Tech (10%), plus Graduation Window & Employment Type checks. |
| **Eligibility & Risk** | Job Verification & Risk Indicators | **Implemented** | Checks HTTPS apply URL, >60-day age, missing salary/website/recruiter info, duplicates, upfront fee & PII keywords/flags. |
| **Applications** | Table View & Drag-and-Drop Kanban (10 Stages) | **Implemented** | `Interested` through `Offer`, `Rejected`, `Withdrawn`; transactional `application_events` history drawer. |
| **Applications** | Structured Rejection Category Tracking | **Implemented** | 8 categories saved in `rejection_reasons` and charted in **Career Analytics**. |
| **Applications** | CSV / Excel Export of Applications | **Planned Feature** | Not available in UI/API yet. |
| **Resumes** | Role-Based PDF & DOCX Upload / Download / Default | **Implemented** | Multer upload (max 5 MB, `.pdf`/`.docx`), private owner download, default resume linking. |
| **Resumes** | Cloud Object Storage (S3 / GCS) for Uploads | **Partially Implemented** | Currently saves to local disk (`UPLOAD_DIR`); Settings advises persistent storage for ephemeral cloud deployments. |
| **Resumes** | Automated PDF / DOCX Resume Text Parsing | **Unavailable** | Not implemented; resume `description` metadata and `My Skills` feed the AI prompt generator. |
| **AI Career Assistant** | Grounded Claude.ai Prompt Generator | **Implemented** | `POST /api/ai/generate-prompt` embeds verified profile, skills, resume metadata, and anti-fabrication rules. |
| **AI Career Assistant** | Structured JSON Validator & Importer | **Implemented** | `POST /api/ai/import-analysis` validates via Zod (`importedAiAnalysisSchema`) and stores prep in `ai_analysis`. |
| **AI Career Assistant** | Direct In-App Paid LLM API Auto-Submission | **Unavailable** | Designed around copy/paste Claude.ai workflow so zero API keys or subscription fees are required. |
| **Follow-Ups & Interviews** | Follow-Up Reminders & Status Buckets | **Implemented** | 7 types; `All`, `Today's`, `Upcoming`, `Overdue`, `Completed` tabs; auto-created when Follow-Up Date set on new app. |
| **Follow-Ups & Interviews** | Interview Round Scheduler & Feedback Log | **Implemented** | 6 round types, 3 modes, 6 outcomes, auto-fills from linked application, prep notes & feedback. |
| **Analytics** | Recharts Career Analytics & Funnel | **Implemented** | Monthly bars, Status pie, Conversion pipeline, Top Roles, Rejection Reasons. |
| **Analytics** | Skill Demand Tracker | **Implemented** | Aggregates `job_skills` demand (`High`, `Medium`, `Low`, `Recorded`), highlights `Preferred Role`, outputs learning actions. |
| **Notifications** | In-Dashboard Notification Feed | **Implemented** | Unread badge + notifications on registration, reminder creation, and interview scheduling. |
| **Notifications** | Outbound Email, SMS, or Browser Push Alerts | **Unavailable** | Currently **Planned Feature** (requires external SMTP/push service). |
| **Multi-Role Portals** | Admin & Placement Coordinator Portals | **Planned Feature** | `users.role` enum (`candidate`, `admin`, `coordinator`) and `requireRole` middleware exist; dedicated UI/routes not built yet. |
| **Public Site** | Home, Features, How It Works, About, Pricing, Legal, Contact | **Implemented** | Full public site; `/contact` saves messages to `contact_messages` when MySQL is connected. |
