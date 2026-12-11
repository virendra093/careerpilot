# CAREERPILOT — COMPLETE USER MANUAL

---

> **Cover Page**
>
> # CareerPilot
> ## *Your Job Search. Your Strategy. Your Next Opportunity.*
>
> **A Complete End-to-End User Guide for Engineering Students, Fresh Graduates, and Job Seekers**
>
> - **Platform Version:** 1.0 (Full-Stack React + Express + MySQL 8 / TiDB Cloud Edition)
> - **Audience:** First-time users, engineering students, fresh graduates, career switchers, and self-hosted workspace administrators
> - **Documentation Scope:** Strictly aligned with the actual implemented CareerPilot codebase. Planned or unavailable features are explicitly labeled throughout.

---

## Table of Contents

- [Part 1: Introduction](#part-1-introduction)
- [Part 2: Getting Started](#part-2-getting-started)
- [Part 3: Dashboard Explanation](#part-3-dashboard-explanation)
- [Part 4: Candidate Profile Management](#part-4-candidate-profile-management)
- [Part 5: Skill Management](#part-5-skill-management)
- [Part 6: Job Discovery & Job Import](#part-6-job-discovery--job-import)
- [Part 7: Fresher Eligibility Analyzer](#part-7-fresher-eligibility-analyzer)
- [Part 8: Job Verification & Risk Indicators](#part-8-job-verification--risk-indicators)
- [Part 9: Application Tracking](#part-9-application-tracking)
- [Part 10: Resume Manager](#part-10-resume-manager)
- [Part 11: AI Career Assistant (Claude.ai Workflow)](#part-11-ai-career-assistant-claudeai-workflow)
- [Part 12: Follow-Up Reminders](#part-12-follow-up-reminders)
- [Part 13: Interview Management](#part-13-interview-management)
- [Part 14: Career Analytics & Insights](#part-14-career-analytics--insights)
- [Part 15: Skill Demand Tracker](#part-15-skill-demand-tracker)
- [Part 16: Notifications & Settings](#part-16-notifications--settings)
- [Part 17: Complete End-to-End Workflow (Day 1 to Day 6+)](#part-17-complete-end-to-end-workflow-day-1-to-day-6)
- [Part 18: Troubleshooting Guide](#part-18-troubleshooting-guide)
- [Part 19: Security, Privacy & Best Practices](#part-19-security-privacy--best-practices)
- [Part 20: Frequently Asked Questions (FAQ)](#part-20-frequently-asked-questions-faq)
- [Part 21: Glossary](#part-21-glossary)
- [Part 22: Quick Reference Guide](#part-22-quick-reference-guide)

---

# Part 1: Introduction

## 1.1 Project Name and Tagline
- **Project Name:** CareerPilot
- **Tagline:** *Your Job Search. Your Strategy. Your Next Opportunity.*

## 1.2 About CareerPilot
CareerPilot is a full-stack job-search and career-management web platform built specifically for engineering students, fresh graduates, and early-career job seekers. Instead of applying randomly across dozens of disconnected job portals with a single generic resume, CareerPilot gives you one structured workspace to store opportunities, test your fresher eligibility honestly, manage role-specific resumes, track every stage of your pipeline, prepare for interviews with an external AI workflow, and analyze your progress using real charts.

## 1.3 Purpose of the Application
The core purpose of CareerPilot is to help job seekers move from unorganized, guesswork-driven applications to a repeatable, measurable job-search strategy grounded in transparent requirement matching and accurate personal records.

## 1.4 Problems Solved by CareerPilot
Freshers and students commonly encounter ten practical obstacles during job hunting. CareerPilot addresses each one directly:

1. **Scattered opportunities across multiple websites:** Centralize manual entries, pasted job descriptions, and external apply links in **Discover Jobs** and **Saved Jobs**.
2. **Difficulty finding true 0-year experience roles:** Filter jobs using **Fresher-friendly only** and **Max min-exp (months)** filters.
3. **Misleading descriptions that say "fresher" while requiring experience:** The **Quick Import** parser and **Fresher Eligibility Analyzer** separate stated numeric experience (`min_experience_months`) from marketing text.
4. **Applying without knowing if you qualify:** The **Fresher Eligibility & Risk Analyzer** calculates a transparent 50/25/15/10 score and lists matching, partial, missing required, and missing preferred skills.
5. **Sending the same resume to every job:** **Resume Manager** lets you store separate PDF/DOCX resumes by role category and link the exact version used on each application.
6. **Forgetting follow-ups and interview dates:** **Follow-ups** and **Interviews** keep deadlines, recruiter outreach dates, round details, and preparation notes in one calendar-ordered workspace.
7. **Not knowing why rejections keep happening:** **My Applications** lets you record a structured **Rejection Category** and reason, which **Career Analytics** aggregates into patterns.
8. **Not knowing which technical skills to learn next:** The **Skill Demand Tracker** compares skills requested across your stored job records against your current proficiency levels.
9. **Disorganized application tracking:** **My Applications** provides both **Table View** and drag-and-drop **Kanban View** across 10 pipeline stages with full event history.
10. **Suspicious, expired, duplicate, or incomplete postings:** **Job Verification & Risk Indicators** checks for missing salary, missing website/recruiter info, non-HTTPS links, postings older than 60 days, duplicate entries, and upfront fee or sensitive PII requests.

## 1.5 Target Users
- **Engineering Students (Pre-final & Final Year):** Preparing for campus drives, internships, and off-campus placements.
- **Fresh Graduates (0–12 Months Experience):** Transitioning from university projects to entry-level software, QA, frontend, backend, or data roles.
- **Early-Career Job Seekers:** Looking for a clean, self-hosted personal tracker without recruiter spam or paid AI subscriptions.
- **Campus Placement Teams (Planned Feature):** Database roles (`admin`, `coordinator`) exist in the schema for future institutional portals.

## 1.6 Key Benefits
- **Transparent Eligibility Logic:** Every point out of 100 is explained in plain English—no black-box "hiring probability" claims.
- **Zero AI API Key Required:** Generate grounded prompts for Claude.ai from your real profile and import validated JSON responses back into your dashboard.
- **Role-Based Resume Discipline:** Always know which resume version you submitted to which company.
- **Honest Data Integrity:** CareerPilot never fabricates metrics or saves fake records when no database is connected.

## 1.7 Main Features Overview
| Module | Sidebar Label | Status | Primary Purpose |
| :--- | :--- | :--- | :--- |
| Dashboard Overview | **Overview** | Implemented | At-a-glance KPI cards, workspace insights, recent applications, and open reminders |
| Profile Management | **My Profile** | Implemented | Store personal, education, graduation year, CGPA, preferences, and URLs |
| Skill Matrix | **My Skills** | Implemented | Manage technical and soft skills with proficiency levels and years |
| Job Discovery & Import | **Discover Jobs** | Implemented | Filter jobs, paste raw job descriptions, check duplicates, and add roles |
| Shortlist | **Saved Jobs** | Implemented | Bookmark promising roles for analysis or AI prep |
| Eligibility & Risk | **Job Analyzer** | Implemented | Evaluate 50/25/15/10 alignment and posting verification warnings |
| Pipeline Tracking | **My Applications** | Implemented | Track 10 stages in Table or Kanban view with audit history |
| Resume Storage | **Resume Manager** | Implemented | Upload private PDF/DOCX files (max 5 MB) by role category |
| AI Assistant | **AI Career Assistant** | Implemented | Generate Claude.ai prompts and import/validate structured JSON prep |
| Reminders | **Follow-ups** | Implemented | Schedule and filter follow-ups (`Today's`, `Upcoming`, `Overdue`, `Completed`) |
| Interview Log | **Interviews** | Implemented | Log rounds, meeting links, outcomes, prep notes, and feedback |
| Analytics & Demand | **Career Analytics** | Implemented | Recharts visualizations, rejection breakdown, and Skill Demand Tracker |
| Activity Feed | **Notifications** | Implemented | In-dashboard notifications for account, reminder, and interview events |
| Diagnostics | **Settings** | Implemented | View session mode, in-memory JWT notice, and MySQL / TiDB Cloud health |

## 1.8 Technology Overview
- **Frontend:** React 19, Vite, Tailwind CSS, React Router DOM, Axios, Context API, Recharts, Lucide React, React Hook Form.
- **Backend:** Node.js, Express.js REST API, `mysql2` connection pool, JSON Web Tokens (JWT), `bcrypt` password hashing, Multer file uploads, Zod input validation, Helmet security headers, `express-rate-limit`.
- **Database:** MySQL 8 (compatible with local MySQL 8.0+ and TiDB Cloud Serverless/Dedicated MySQL via TLSv1.2+).

## 1.9 System Requirements
- **For End Users (Browser):** Any modern desktop or mobile web browser (Chrome, Edge, Firefox, Safari) with JavaScript enabled.
- **For Self-Hosting / Local Development:**
  - Node.js 18+ (Node.js 20/22 recommended) and `npm`.
  - Access to a **MySQL 8.0+** server or a free **TiDB Cloud** MySQL cluster (optional if you only want to inspect the read-only **UI Preview Mode**).
  - Optional free account on **Claude.ai** (or another JSON-capable LLM) if you use the **AI Career Assistant** workflow.

---

# Part 2: Getting Started

## 2.1 How to Access CareerPilot
1. Open your browser and navigate to the application URL (for local development, `http://localhost:3000`).
2. You will land on the public **Home** page (`/`), which includes a navigation bar with **Features**, **How It Works**, **About**, **Pricing**, **Contact**, and a **Sign In** button (or **Open Dashboard** if already signed in).
3. To create a new candidate account, click **Start Your Career Journey** on the Home page or navigate directly to `/register`.
4. To sign into an existing account, click **Sign In** in the top-right header (`/login`).

`[Insert screenshot: Public Home Page and Navigation Header showing Sign In and Start Your Career Journey buttons]`

## 2.2 How to Register a New Account
1. Open the **Create Your Candidate Account** page (`/register`).
2. Check the database status banner near the top of the card:
   - If MySQL 8 or TiDB Cloud is connected, proceed directly with registration.
   - If the database is not connected yet, you will see a notice and the option **Inspect Dashboard UI (No Database Mode)** to explore dashboard layouts safely without saving data.
3. Fill in all four registration fields (**Full Name**, **Email Address**, **Password**, **Confirm Password**).
4. Click **Start Your Career Journey**.
5. Upon success, CareerPilot creates your user record, initializes your candidate profile with `is_fresher = true` and `experience_months = 0`, adds a welcome notification, signs you in automatically, and redirects you to `/dashboard`.

## 2.3 Registration Field Descriptions
| Field Label | Required | Rules & Validation | Example |
| :--- | :--- | :--- | :--- |
| **Full Name** | Yes | Minimum 2 characters, maximum 150 characters | `Priya Nair` |
| **Email Address** | Yes | Valid email format, stored lowercase, must be unique (max 255 chars) | `priya@example.com` |
| **Password** | Yes | Minimum 8 characters, maximum 128 characters | `StrongPass#2026` |
| **Confirm Password** | Yes | Must match the **Password** field exactly | `StrongPass#2026` |

## 2.4 How to Log In
1. Click **Sign In** in the top navigation bar (`/login`).
2. Enter your registered **Email Address** and **Password**.
3. Click **Sign In**.
4. CareerPilot verifies your credentials against the `bcrypt` hash stored in MySQL and issues a 7-day JWT held strictly in browser memory (never written to `localStorage` or `sessionStorage`).
5. You are redirected to the **Overview** dashboard (`/dashboard`).

> **Important Note on Page Reloads:** Because CareerPilot keeps your JWT token in memory rather than `localStorage` for stronger XSS protection, refreshing the browser tab clears your in-memory session and requires signing in again.

## 2.5 How to Log Out
1. Look at the bottom-left of the dashboard sidebar.
2. Click **Logout** (or **Exit UI Preview** if you are in UI Preview Mode).
3. Your in-memory JWT token and user session are cleared immediately, a confirmation toast ("You have been signed out.") appears, and you are returned to the public home page (`/`).

## 2.6 Forgot-Password Process (Actual Implemented Behavior)
CareerPilot includes a **Password Recovery** page at `/forgot-password` accessible via the **Forgot password?** link on the Sign In screen.

- **Self-Service Email Password Reset:** **Unavailable** (unless an external SMTP email delivery provider is manually integrated outside the current codebase). CareerPilot does not transmit password-reset emails.
- **What Is Implemented:** The `/forgot-password` page explains the manual **Self-Hosted / Local Recovery** procedure:
  1. If you administer your own MySQL 8 or TiDB Cloud instance, generate a new `bcrypt` password hash (for example via Node.js: `node -e "import('bcrypt').then(b => b.default.hash('NewPass123!', 12).then(console.log))"`).
  2. Update the `password_hash` column for your email row in the `users` table in MySQL.
  3. Return to `/login` (**Back to Sign In**) and sign in with your new password, or use **Contact Support** (`/contact`) to reach your workspace administrator.

## 2.7 First-Time User Experience
When you sign in for the first time with a connected database:
- **Overview** shows `0` across saved jobs, applications, interviews, offers, and rejections, and your **Profile Completion** starts at `6%` (because `full_name` is already saved from registration—1 of 16 completion fields).
- Your **Notifications** bell icon displays `1` unread message: *"Welcome to CareerPilot — Complete your candidate profile and add your technical skills to unlock accurate eligibility analysis."*
- If you enter via **Inspect Dashboard UI (No Database Mode)** without a configured MySQL database, a banner reminds you: *"Frontend UI Preview Mode: Exploring dashboard screens without database credentials. Displayed metrics are empty states; no fake records are saved permanently."* Any attempt to save, edit, or delete in preview mode returns a clear `503` setup message.

`[Insert screenshot: Login Page showing Sign In form and UI Preview Mode option]`

## 2.8 Initial Account Configuration (Recommended Order)
1. Open **My Profile** (`/dashboard/profile`) and fill in your personal, educational, and preference fields.
2. Open **My Skills** (`/dashboard/skills`) and add at least 5–8 core skills with honest proficiency levels.
3. Open **Resume Manager** (`/dashboard/resumes`) and upload your primary PDF or DOCX resume.
4. Open **Discover Jobs** (`/dashboard/jobs`) to inspect seeded demonstration jobs (marked **Demonstration Record** when `database/seed.sql` is loaded) or add your first real job posting.

## 2.9 Common Registration and Login Errors
| Error Message Shown | Cause | How to Resolve |
| :--- | :--- | :--- |
| `An account with this email address already exists.` | Email is already registered in `users`. | Go to `/login` and sign in, or register with a different email. |
| `Full name must be at least 2 characters.` | Name is blank or 1 character. | Enter at least 2 characters in **Full Name**. |
| `Use at least 8 characters.` | Password is shorter than 8 characters. | Use a password of 8–128 characters. |
| `Passwords do not match.` | **Confirm Password** differs from **Password**. | Re-type both password fields identically. |
| `Invalid email or password.` | Email not found or wrong password. | Check spelling/caps lock; ask your DB admin for a hash reset if forgotten. |
| `MySQL 8 / TiDB Cloud database is not configured...` | Backend `.env` lacks `DB_HOST`, `DB_USER`, `DB_NAME` (or `DATABASE_URL`). | Configure `.env` and run `database/schema.sql`, or click **Inspect Dashboard UI (No Database Mode)** to browse screens. |
| `This account is inactive. Please contact support.` | `is_active = 0` on your row in `users`. | Ask your database administrator to set `is_active = 1`. |

---

# Part 3: Dashboard Explanation

After signing in, you arrive at **Career Overview** (`/dashboard`). At the top right of this view are two quick action buttons: **Add or Discover Jobs** (links to `/dashboard/jobs`) and **Run Eligibility Check** (links to `/dashboard/analyzer`).

`[Insert screenshot: Career Overview Dashboard showing 8 KPI cards, Workspace Insights, Recent Applications, and Open Follow-Up Reminders]`

## 3.1 Dashboard Summary Metrics (8 Cards)
Every number on the dashboard is computed live from your MySQL database rows—nothing is hardcoded or guessed.

| Metric Card | How It Is Calculated | Why It Is Useful |
| :--- | :--- | :--- |
| **Total Jobs Saved** | Count of rows in `saved_jobs` for your user account. | Shows how large your curated shortlist is before applying. |
| **Total Applications** | Count of all rows in `applications` for your user account (across all 10 statuses). | Tracks overall job-search volume over time. |
| **Applications This Month** | Count of applications whose `application_date` falls in the current calendar month and year. | Measures your current monthly momentum and consistency. |
| **Interviews Scheduled** | Count of rows in `interview_details` with `outcome = 'Scheduled'`. | Keeps upcoming interview commitments visible immediately on login. |
| **Offers Received** | Count of applications with `status = 'Offer'`. | Highlights confirmed job offers won. |
| **Rejections** | Count of applications with `status = 'Rejected'`. | Encourages honest tracking so you can analyze rejection categories in Analytics. |
| **Pending Follow-Ups** | Count of rows in `reminders` where `is_completed = 0`. | Prevents missed recruiter follow-ups and assessment deadlines. |
| **Profile Completion** | Percentage (`0%` to `100%`) of the 16 tracked profile fields filled in **My Profile**. | Reminds you to complete fields needed by the Eligibility Analyzer. |

## 3.2 Workspace Insights
Located on the left side below the metric cards, **Workspace Insights** generates real, conditional observations strictly from your database records:
- **Open reminders:** Appears when `pendingFollowUps > 0` (e.g., *"You have 3 open reminder(s) scheduled in your Follow-ups queue."*).
- **Due follow-up dates:** Appears when active (`Applied` or `Shortlisted`) applications have a `follow_up_date` on or before today.
- **Top requested skills in saved jobs:** Lists up to the top 3 most frequent skills across your `saved_jobs`.
- **Experience-gap alert:** Warns if any applications linked to a job specify a higher `min_experience_months` than your profile's `experience_months`.
- **Missing salary transparency alert:** Counts how many of your saved jobs have `salary_disclosed = 0`.
- If you have not saved jobs, applications, or reminders yet, it displays an empty state advising you to add your first records.

## 3.3 Recent Applications
Displays up to your **5 most recently updated applications** (`position_title`, `company_name`, `application_date`, and current `status`), with a **View all** link to `/dashboard/applications`.

## 3.4 Open Follow-Up Reminders
Displays up to **5 upcoming incomplete reminders** ordered by `reminder_date` ascending, showing the reminder `title`, `reminder_type`, `priority`, and due date, with a **Manage** link to `/dashboard/follow-ups`.

---

# Part 4: Candidate Profile Management

Open **My Profile** from the sidebar (`/dashboard/profile`). CareerPilot automatically creates a skeleton profile row when you register; editing and saving keeps your profile up to date.

`[Insert screenshot: My Profile page showing Profile Completion bar and the three form sections]`

## 4.1 Profile Completion Percentage
At the top right of **My Profile**, a progress bar shows **Profile Completion** (`0%`–`100%`). It is calculated as `(filled_fields / 16) * 100`, rounded to the nearest integer, across these **16 specific fields**:
1. `full_name`
2. `phone`
3. `city`
4. `country`
5. `preferred_locations`
6. `graduation_degree`
7. `branch`
8. `college_name`
9. `graduation_year`
10. `cgpa_percentage`
11. `preferred_roles`
12. `preferred_employment_type`
13. `work_mode`
14. `expected_salary`
15. `linkedin_url`
16. `summary`

*(Note: `email` is read-only from your account, and `state`, `experience_months`, `is_fresher`, `github_url`, and `portfolio_url` are saved in your profile record even though they are not part of the 16-field completion denominator.)*

## 4.2 Profile Sections & Field Reference

### Section 1: Personal & Location Details
- **Full Name \*** (Required, max 150 chars)
- **Email (Account Login)** (Disabled/read-only)
- **Phone** (Optional, max 40 chars)
- **Current City** (Optional, max 100 chars — used by the Eligibility Analyzer's 15% Location score!)
- **State** (Optional, max 100 chars)
- **Country** (Optional, max 100 chars)
- **Preferred Job Locations (comma-separated)** (Optional, max 500 chars — e.g., `Bengaluru, Pune, Remote`; matched directly against job locations)

### Section 2: Education & Experience
- **Graduation Degree** (e.g., `B.E. / B.Tech`, max 120 chars)
- **Branch / Specialization** (e.g., `Computer Science`, max 120 chars)
- **College / University** (max 200 chars)
- **Graduation Year** (Integer between `1980` and `2040` — checked against job graduation-year windows!)
- **CGPA or Percentage** (max 30 chars, e.g., `8.4 CGPA` or `82%`)
- **Total Experience (Months)** (Integer `0`–`600`; default `0` for freshers — used for the 25% Experience score!)
- **I am a fresher / entry-level graduate** (Checkbox; checked by default)

### Section 3: Career Preferences & Links
- **Preferred Job Roles (comma-separated)** (e.g., `Backend Engineer, Full Stack Developer`; used by **Skill Demand Tracker** to highlight `Preferred Role` skills!)
- **Preferred Employment Type** (`Full-time`, `Internship`, `Part-time`, or `Contract`)
- **Preferred Work Mode** (`Any`, `On-site`, `Hybrid`, or `Remote`)
- **Expected Salary / CTC** (e.g., `5-7 LPA`, max 80 chars)
- **LinkedIn URL**, **GitHub URL**, **Portfolio URL** (Must start with `http://` or `https://`)
- **Career Summary** (Textarea, max 2000 chars — included in generated Claude.ai prompts!)

## 4.3 How to Edit and Save Your Profile
1. Click **My Profile** in the sidebar.
2. Fill in or update fields across the three sections.
3. Click **Save Profile** at the bottom right.
4. Wait for the confirmation toast (`"Profile updated."`) and check that your **Profile Completion** bar updates.

## 4.4 Practical Example: Computer Science Fresher Profile
- **Full Name:** `Aarav Kulkarni`
- **Phone:** `+91 98765 43210`
- **Current City / State / Country:** `Pune`, `Maharashtra`, `India`
- **Preferred Job Locations:** `Bengaluru, Pune, Hyderabad, Remote`
- **Graduation Degree / Branch:** `B.Tech`, `Computer Science & Engineering`
- **College / University:** `Pune Institute of Computer Technology`
- **Graduation Year / CGPA:** `2026`, `8.6 CGPA`
- **Total Experience (Months):** `0` | **Fresher checkbox:** Checked
- **Preferred Job Roles:** `Junior Backend Engineer, Software Developer`
- **Preferred Employment Type / Work Mode:** `Full-time`, `Hybrid`
- **Expected Salary:** `5.5 - 7.5 LPA`
- **LinkedIn / GitHub:** `https://linkedin.com/in/aarav-k`, `https://github.com/aarav-k`
- **Career Summary:** `2026 Computer Science graduate focused on Java, REST APIs, and MySQL relational database design through academic backend projects.`
- **Result:** All 16 completion fields are filled -> **Profile Completion = 100%**.

---

# Part 5: Skill Management

Open **My Skills** from the sidebar (`/dashboard/skills`). Your skill list powers both the **Fresher Eligibility Analyzer** (50% Skills + 10% Technology weights) and the **Skill Demand Tracker**.

`[Insert screenshot: My Skills page showing Search & Add From Skill Catalog, Add Custom Skill, and Your Recorded Skills table]`

## 5.1 Searching and Adding from the Standard Catalog
When `database/seed.sql` is loaded, CareerPilot includes **34 standard technical and soft skills** across 9 categories (`Programming Languages`, `Frontend`, `Backend`, `Database`, `Frameworks`, `Testing`, `Cloud and DevOps`, `Tools`, `Soft Skills`).

1. Under **Search & Add From Skill Catalog**, type a skill name (e.g., `Java`, `React`, `MySQL`) or choose a category from the dropdown (`All`, `Programming Languages`, etc.).
2. Choose your **Initial Level** (`Beginner`, `Intermediate`, `Advanced`, or `Expert`) and **Years** (supports half-year increments like `0`, `0.5`, `1.0`).
3. Click **+ Add** next to any matching skill (up to 25 unadded matches show at once; added skills are automatically hidden from the catalog list to prevent duplicates).

## 5.2 Adding a Custom Skill
If a framework or tool is not in the catalog (for example, `Playwright` or `Spring Security`):
1. Look at the **Add Custom Skill** panel on the right.
2. Enter the **Skill Name** (e.g., `Playwright`).
3. Choose the matching **Category** (cannot be `All`).
4. Set your **Initial Level** and **Years** in the left panel if you want something other than the default (`Intermediate`, `0`).
5. Click **Add Custom Skill**.

## 5.3 Updating Proficiency Levels and Deleting Skills
In **Your Recorded Skills**:
- **Change Proficiency:** Use the dropdown in the **Proficiency Indicator** column (`Beginner` 25%, `Intermediate` 50%, `Advanced` 75%, `Expert` 100%). Changes save immediately.
- **Update Years:** Edit the **Years** number input and click outside the box (`onBlur`) to save.
- **Remove a Skill:** Click the red trash icon in the **Action** column and confirm **Remove** in the confirmation dialog.

> **Why Proficiency Matters:** In the Eligibility Analyzer, required skills held at `Beginner` level count as **Partially Matching** (65% credit instead of 100%), so keeping proficiency honest reveals which skills need practical strengthening before applying.

## 5.4 Practical Skill Matrix Example
For a full-stack/backend fresher targeting Java + React roles:
- `Java` — Programming Languages — `Advanced` — `1.5` years
- `JavaScript` — Programming Languages — `Intermediate` — `1.0` years
- `React` — Frontend — `Intermediate` — `1.0` years
- `Node.js` — Backend — `Beginner` — `0.5` years
- `MySQL` — Database — `Advanced` — `1.0` years
- `REST APIs` — Backend — `Intermediate` — `1.0` years
- `Git` — Tools — `Intermediate` — `1.5` years

---

# Part 6: Job Discovery & Job Import

Open **Discover Jobs** from the sidebar (`/dashboard/jobs`).

> **Important Honesty Note:** CareerPilot **does not scrape external job websites** or call external job-board APIs. Instead, it displays:
> 1. **Demonstration Records** (if `database/seed.sql` was imported—clearly labeled `Demonstration Record` in orange with `is_demo = 1`).
> 2. **Your Personal Job Records** created manually or extracted from job descriptions you paste.

`[Insert screenshot: Discover Jobs page with 11-field filter grid and job cards]`

## 6.1 Filtering Jobs (All 11 Implemented Filters)
1. **Keyword Search:** Searches across job `title`, `company_name`, and `description`.
2. **Job title filter:** Matches partial job titles (e.g., `Backend`).
3. **Company filter:** Matches partial company names.
4. **Location filter:** Matches partial city/region names.
5. **Technology:** Matches jobs tagged with a skill name (e.g., `Java`, `React`).
6. **Max min-exp (months):** Shows jobs with `min_experience_months <= X` (or unstated experience). Enter `0` to find strict 0-month minimum postings.
7. **Min disclosed salary:** Filters jobs where disclosed `salary_min` or `salary_max` meets your threshold.
8. **Work Modes:** `All Work Modes`, `On-site`, `Hybrid`, `Remote`.
9. **Employment Types:** `All Employment Types`, `Full-time`, `Internship`, `Part-time`, `Contract`.
10. **Any Posted Date:** `Any Posted Date`, `Last 7 days`, `Last 14 days`, `Last 30 days`.
11. **Fresher-friendly only (Checkbox):** Filters to jobs flagged `fresher_friendly = true` or `min_experience_months = 0`.

## 6.2 Adding or Importing a Job Record
Click **+ Add / Import Job** at the top right to open the modal.

### Option A: Quick Import (Paste Raw Job Description)
1. Paste at least **20 characters** of raw job description text into **Quick Import: Paste Raw Job Description**.
2. Click **Extract Structured Fields**.
3. CareerPilot's local parser (`jdParserService.js`) extracts:
   - Explicit labelled lines (`Role:`, `Position:`, `Job Title:`, `Company:`, `Organization:`, `Location:`) or uses the first short line as a candidate title.
   - **Work Mode** (`Remote`, `Hybrid`, `On-site`) and **Employment Type** (`Internship`, `Part-time`, `Contract`, `Full-time`).
   - **Experience Window** (parses patterns like `0-2 years`, `2+ years of experience`, or keywords like `fresher` / `entry level` -> `0`–`12` months).
   - **Detected Skills** by matching whole-word boundaries against your database `skills` catalog.
4. Review and fill any fields left blank (especially **Company Name \***, **Job Title \***, **Apply Link**, **Salary**, and **Preferred Skills**).

### Option B: Manual Entry
Fill out any combination of the form fields:
- **Required:** **Job Title \***, **Company Name \***, **Job Description \*** (min 10 chars).
- **Optional Details:** Company Website (`https://...`), Location, Employment Type, Work Mode, Min Experience (Months), Job Source (`Manual Entry`, `Imported JD`, `External Job Link`), Apply Link (`https://...`), Recruiter Info, Salary Min / Max, Posted Date, Application Deadline, Required Skills (comma-separated), Preferred Skills (comma-separated).
- **Risk & Eligibility Checkboxes:** `Fresher-friendly`, `Posting mentions fee/payment`, `Requests sensitive PII upfront`.

## 6.3 Duplicate Detection
When you click **Save Job Record**, CareerPilot checks if a job with the same normalized title and company already exists for your workspace.
- If a match is found, a `409 POSSIBLE_DUPLICATE` warning banner appears inside the modal: *"A similar job (...) already exists. Confirm if you want to create a duplicate."*
- Click **Save Anyway** if you intentionally want both records, or edit the title/company and cancel.

## 6.4 Saving Jobs & Actions on Job Cards
Each job card gives you up to four actions:
- **Save / Saved:** Bookmarks or removes the job in **Saved Jobs** (`/dashboard/saved-jobs`).
- **Analyze:** Opens **Fresher Eligibility & Risk Analyzer** pre-loaded with that job.
- **Track App:** Immediately creates an application in **My Applications** with status `Interested` and redirects you to `/dashboard/applications`.
- **Trash Icon (Delete):** Available on your own created job records (seeded demonstration records with `user_id = NULL` cannot be deleted by users).

On the **Saved Jobs** page (`/dashboard/saved-jobs`), you also get a direct **Prepare with AI** button that opens **AI Career Assistant** with that job pre-selected.

## 6.5 Practical Example: Adding a Software Developer Job
Suppose you copy this posting from a career page:
> *Role: Junior Software Developer*
> *Company: VerveLogic Labs*
> *Location: Bengaluru (Hybrid)*
> *We are hiring 2025/2026 graduates (0-1 year experience) with strong Java, MySQL, REST APIs, and Git skills. Knowledge of Spring Boot is a plus. CTC: 550000 - 700000 INR. Apply at https://vervelogic.example/careers/jr-dev.*

1. Click **Add / Import Job**, paste the text, and click **Extract Structured Fields**.
2. Confirm `Title = Junior Software Developer`, `Company = VerveLogic Labs`, `Location = Bengaluru (Hybrid)`, `Work Mode = Hybrid`, `Min Experience = 0`, `Required Skills = Java, MySQL, REST APIs, Git`.
3. Move `Spring Boot` into **Preferred Skills** (since it says *"is a plus"*), add `Salary Min = 550000`, `Salary Max = 700000`, `Apply Link = https://vervelogic.example/careers/jr-dev`, and today's **Posted Date**.
4. Click **Save Job Record**.

---

# Part 7: Fresher Eligibility Analyzer

Open **Job Analyzer** (`/dashboard/analyzer`) from the sidebar or by clicking **Analyze** on any job card.

`[Insert screenshot: Job Analyzer showing Alignment Score, 4 component weights, Job Verification panel, and Skill Match Breakdown]`

## 7.1 Transparent Weighting Formula (Total = 100 Points)
CareerPilot calculates a requirement alignment score using four fixed, inspectable components:
1. **Skills Compatibility — 50% (max 50 points)**
2. **Experience Eligibility — 25% (max 25 points)**
3. **Location Compatibility — 15% (max 15 points)**
4. **Technology Alignment — 10% (max 10 points)**

> **Disclaimer:** As displayed directly in the UI, *"Score reflects transparent requirement alignment (Skills 50%, Experience 25%, Location 15%, Technology 10%) and is a planning guide, not a hiring probability."*

## 7.2 How Each Component Is Calculated

### 1. Skills Compatibility (Weight: 50)
- Splits job skills into **Required** and **Preferred**.
- **Required skills held at `Intermediate`, `Advanced`, or `Expert`:** Count as **Matching (1.0 credit)**.
- **Required skills held at `Beginner`:** Count as **Partially Matching (0.65 credit)**.
- **Missing required skills:** `0` credit.
- **Formula when required skills exist:** `reqScore = (matchedReq + partialReq * 0.65) / totalRequired`; `prefScore = matchedPref / totalPreferred` (or `1` if no preferred skills exist); `skillsRatio = (reqScore * 0.8) + (prefScore * 0.2)`; `score = Math.round(skillsRatio * 50)`.
- **If only preferred skills exist:** `Math.min(1, 0.5 + (matchedPref / totalPref) * 0.5)`.
- **If no structured skills are attached to the job:** Neutral baseline `0.75` (`38 / 50`) so incomplete postings are never harshly penalized.

### 2. Experience Eligibility (Weight: 25)
- Compares your profile's `experience_months` against the job's `min_experience_months`:
  - `candidateExpMonths >= jobMinExp` (and not >24 months above max): `1.0` (`25 / 25`) — *Matches Requirement*.
  - Gap of **1 to 6 months** below minimum: `0.55` (`14 / 25`) — *Close to Requirement*.
  - Gap of **more than 6 months** below minimum: `0.10` (`3 / 25`) — *Below Requirement*.
  - No numeric `min_experience_months`, but `experience_text` contains `"fresher"` or `"0"`: `1.0` (`25 / 25`).
  - No numeric `min_experience_months` and ambiguous text: `0.60` (`15 / 25`).
  - Experience completely unstated: `0.75` (`19 / 25`) — *Insufficient Information*.

### 3. Location Compatibility (Weight: 15)
- Job Work Mode is `Remote`: `1.0` (`15 / 15`).
- Job location matches your **Current City** or any city in your **Preferred Job Locations**: `1.0` (`15 / 15`).
- Job location unstated: `0.75` (`11 / 15`).
- Profile has no city/preferred locations entered: `0.70` (`11 / 15`).
- Different city, but matching **Work Mode** (e.g., both `Hybrid`): `0.65` (`10 / 15`).
- Different city and different/unspecified work mode: `0.35` (`5 / 15`).

### 4. Technology Alignment (Weight: 10)
- Considers skills in technical categories (`Programming Languages`, `Frontend`, `Backend`, `Database`, `Frameworks`, `Testing`, `Cloud and DevOps`, `Tools`).
- Exact tech skill match: `1.0` credit; un-matched job tech skill where you hold another skill in the **same category**: `0.4` partial credit.
- `techRatio = Math.min(1, (exact + sameCategory * 0.4) / jobTechSkills.length)`; `score = Math.round(techRatio * 10)`.
- If job lists no technical category skills: neutral `0.75` (`8 / 10`).

## 7.3 Qualification Checks, Verdicts & Recommendations
Below the scores, **Qualification & Policy Checks** inspect:
- **Education Requirement** (displays the job's stated degree requirement or `Not specified`).
- **Graduation Year Window** (checks whether your profile's `graduation_year` falls within `graduation_year_min`–`graduation_year_max`).
- **Employment Type** (compares job type vs your `preferred_employment_type`).

Possible **Eligibility Results** and **Recommendations**:
- **Insufficient Information** -> *Contact recruiter for clarification* (triggered if you have 0 skills recorded, or the job has 0 skills AND no experience info).
- **Not Eligible** -> *Skip this opportunity* (triggered if experience gap > 6 months, graduation year is outside stated window, or overall score < 45).
- **Eligible** -> *Apply* (triggered when 0 required skills are missing, experience ratio >= 0.75, and overall score >= 72).
- **Possibly Eligible** -> *Apply after improving specific skills* (if 1–2 required skills are missing and score >= 52) or *Contact recruiter for clarification*.

## 7.4 Worked Calculation Example: Java Backend Fresher
**Candidate Profile & Skills (Aarav):**
- Experience: `0` months (`is_fresher = true`), City: `Pune`, Preferred Locations: `Bengaluru, Pune, Hyderabad, Remote`, Graduation Year: `2026`.
- Skills: `Java (Advanced)`, `MySQL (Advanced)`, `REST APIs (Intermediate)`, `Git (Intermediate)`, `Postman (Beginner)`.

**Target Job:** *Junior Backend Engineer (Java / MySQL)* in `Bengaluru`, `0` min experience, Grad Year `2024–2026`.
- Required Skills (4): `Java`, `MySQL`, `REST APIs`, `Git`.
- Preferred Skills (2): `Postman`, `Spring Boot`.

**Step-by-Step Calculation:**
1. **Skills Compatibility (50%):**
   - Required matched: 4 (`Java`, `MySQL`, `REST APIs`, `Git` — all Intermediate or higher). Partial required: 0. -> `reqScore = (4 + 0) / 4 = 1.0`.
   - Preferred matched: 1 of 2 (`Postman` matched; `Spring Boot` missing). -> `prefScore = 1 / 2 = 0.5`.
   - Combined ratio: `(1.0 * 0.8) + (0.5 * 0.2) = 0.80 + 0.10 = 0.90`.
   - **Skills Score:** `Math.round(0.90 * 50) = 45 / 50`.
2. **Experience Eligibility (25%):**
   - Candidate `0` months >= Job minimum `0` months. Ratio = `1.0`.
   - **Experience Score:** `25 / 25`.
3. **Location Compatibility (15%):**
   - Job is `Bengaluru`, which is in Aarav's `Preferred Locations`. Ratio = `1.0`.
   - **Location Score:** `15 / 15`.
4. **Technology Alignment (10%):**
   - All 6 job skills are technical. Aarav has 5 exact matches (`Java`, `MySQL`, `REST APIs`, `Git`, `Postman`). `Spring Boot` (`Frameworks`) has 0 same-category overlap in Aarav's list.
   - Ratio: `(5 + 0) / 6 = 0.8333`.
   - **Technology Score:** `Math.round(0.8333 * 10) = 8 / 10`.
5. **Total Alignment Score:** `45 + 25 + 15 + 8 = 93 / 100`.
6. **Graduation Window:** `2026` falls inside `2024–2026` (`Matches`).
7. **Verdict:** Missing Required Skills = `0`, Experience Ratio >= `0.75`, Overall Score >= `72` -> **Eligible** | Recommendation: **Apply**.

---

# Part 8: Job Verification & Risk Indicators

Right beside the Eligibility card on **Job Analyzer**, the **Job Verification** panel evaluates posting completeness and warning signs.

## 8.1 Verification Signals Checked Automatically
- **Verified Signals Present (Green):**
  - Company name is provided.
  - Company website URL is recorded.
  - Recruiter or hiring team contact info is included.
  - Application link uses `https://` encryption.
  - Detailed job description is present (>= 100 characters).
  - Experience requirement is stated.
  - Compensation details are disclosed (`salary_disclosed = 1` or min/max filled).
  - Posting date is recent (<= 60 days old).
- **Missing Information (Orange):** Lists missing fields such as absent company website, absent recruiter info, missing apply URL, brief description (< 100 chars), unstated experience, undisclosed salary, or missing posting date.
- **Risk & Warning Reasons (Red):**
  - Non-HTTPS or invalid application URL format.
  - Posting date older than **60 days** (*"may be expired"*).
  - Duplicate job records detected with the same title and company.
  - **Payment / Fee Keywords or Flag:** Flags text containing `registration fee`, `security deposit`, `training fee`, `pay to apply`, `processing fee`, or the manual `asks_for_payment` checkbox.
  - **Sensitive PII Keywords or Flag:** Flags text containing `aadhaar`, `pan card copy`, `bank pin`, `otp`, `credit card`, `passport number`, or the `asks_sensitive_info` checkbox.

## 8.2 Verification Status Meanings
| Status | Trigger Condition | Suggested User Action |
| :--- | :--- | :--- |
| **Information Complete** | Zero warnings and zero missing fields. | Posting has strong structural transparency; verify on official company careers page before applying. |
| **Needs Verification** | 1–2 missing fields, OR non-high-risk warnings (such as >60 days old, duplicate, or HTTP link). | Check official company website, confirm if the role is still open, and verify salary/recruiter details. |
| **Information Missing** | 3 or more informational fields are missing (and no red warnings). | Be cautious—gather missing details from the employer's official portal before sharing personal data. |
| **Potential Risk Indicators** | Mentions or flags upfront payment/fees OR requests sensitive financial/identity details upfront. | **Do not pay fees or send Aadhaar/OTP/bank PIN.** Verify independently or skip the posting. |

> **Verification Disclaimer:** *"CareerPilot provides informational risk indicators. It does not guarantee that a job or employer is genuine."*

---

# Part 9: Application Tracking

Open **My Applications** (`/dashboard/applications`) from the sidebar.

`[Insert screenshot: My Applications Kanban View and Table View toggle]`

## 9.1 The 10 Pipeline Stages
1. `Interested`
2. `Shortlisted`
3. `Ready to Apply`
4. `Applied`
5. `Assessment`
6. `Technical Interview`
7. `HR Interview`
8. `Offer`
9. `Rejected`
10. `Withdrawn`

## 9.2 Table View vs. Kanban View
Use the top-right view switcher (**Table View** / **Kanban View**):
- **Table View:** Shows Position & Company, an inline **Status** dropdown for instant stage updates, Applied Date, Linked Resume title, Follow-Up date, and action buttons (**History**, **Edit**, Trash icon).
- **Kanban View:** Displays 10 horizontal stage columns. Drag any application card and drop it into another column to update its status transactionally and append an event to its history timeline.

## 9.3 Creating and Editing Applications
1. Click **+ Add Application** (or click **Track App** directly from a card in **Discover Jobs**).
2. Fill in **Company \***, **Position \***, **Application Date \*** (defaults to today), **Status**, **Linked Resume** (auto-selects your default resume if one exists), **Follow-Up Date**, **Recruiter Contact**, **Expected Salary**, and **Notes**.
   - **Automatic Reminder Bonus:** When you provide a **Follow-Up Date** while *creating* a new application, CareerPilot automatically creates a matching **Application follow-up** reminder in your **Follow-ups** queue!
3. Click **Save Application**.
4. To filter existing applications, use the **Search company, position, or notes...** box or the **All Statuses** dropdown.

## 9.4 Recording Rejections & Viewing Event History
- **Rejection Tracking:** Whenever you set an application's **Status** to `Rejected` inside the **Edit Application** modal, two additional fields appear: **Rejection Category** (`Skills Gap`, `Experience Requirement`, `Assessment Score`, `Technical Interview`, `HR / Culture Fit`, `Position Closed / Freeze`, `No Response`, `Other`) and **Rejection Reason / Details**. Saving updates both the application and the `rejection_reasons` analytics table.
- **History Drawer:** Click **History** on any application row or Kanban card to view the timestamped audit trail (`from_status -> to_status` and notes) stored in `application_events`.

## 9.5 Practical Example: Interested -> Applied -> Technical Interview
1. On Day 1, click **Track App** on *Junior Software Developer — VerveLogic Labs*. It enters **My Applications** as `Interested`.
2. On Day 2, after updating your backend resume, click **Edit** on that application, link `Backend Java Resume v2`, enter `hr@vervelogic.example` in **Recruiter Contact**, set **Follow-Up Date** to 7 days later, change **Status** to `Applied`, and save.
3. On Day 6, after passing the coding test and getting a call, drag the card on **Kanban View** from `Applied` -> `Technical Interview` (or change the Table dropdown).
4. Click **History** to verify all three stage transitions are preserved with timestamps.

---

# Part 10: Resume Manager

Open **Resume Manager** (`/dashboard/resumes`) from the sidebar.

`[Insert screenshot: Resume Manager showing Upload New Resume form and uploaded resume cards]`

## 10.1 Uploading and Categorizing Resumes
1. Under **Upload New Resume**, choose a **Resume File (.pdf or .docx) \*** (maximum **5 MB** per file; older `.doc` or image files are rejected by the server filter).
2. Enter a **Display Title** (e.g., `Backend Java Resume v2`; if left blank, CareerPilot uses the filename).
3. Select a **Role Category**:
   - `Java Developer Resume`
   - `Frontend Developer Resume`
   - `Full Stack Developer Resume`
   - `QA Automation Resume`
   - `Data Analyst Resume`
   - `General Software Engineering`
4. Add **Description / Notes** (optional, max 500 chars—note that this description is shared with the Claude.ai prompt generator when you select a resume!).
5. Check **Mark as default resume** if this should auto-select on new applications (your very first uploaded resume becomes default automatically).
6. Click **Upload Resume**.

## 10.2 Managing Uploaded Resumes
- **Set Default:** Click **Set Default** on any non-default resume card.
- **Rename / Edit:** Update Display Title, Role Category, or Description inline and click **Save**.
- **Download:** Click **Download** to retrieve the stored PDF/DOCX file with its original filename.
- **Delete:** Click the red trash icon and confirm. Linked applications remain intact (`resume_id` is set to `NULL` safely).

> **Important Storage & Parsing Notes:**
> - CareerPilot stores files privately per user inside `UPLOAD_DIR` (default `./backend/uploads`) and serves downloads only to the authenticated owner. If hosting on ephemeral cloud containers without persistent disks, configure persistent storage before production use.
> - **Automated PDF/DOCX text extraction** is **Unavailable**; the **Description / Notes** field and your **My Skills** list provide structured context to the AI Career Assistant.

## 10.3 Practical Multi-Resume Strategy
- Upload `Java_Backend_Aarav.pdf` under **Java Developer Resume** (*"Highlights Java, REST APIs, MySQL schema design, and Postman testing"*).
- Upload `React_Frontend_Aarav.pdf` under **Frontend Developer Resume** (*"Highlights React, Tailwind CSS, responsive forms, and GitHub UI projects"*).
- Upload `QA_Automation_Aarav.pdf` under **QA Automation Resume** (*"Highlights Selenium, JUnit, and API testing"*).

---

# Part 11: AI Career Assistant (Claude.ai Workflow)

Open **AI Career Assistant** (`/dashboard/ai-assistant`) from the sidebar. This module gives you structured AI career preparation **without requiring a paid LLM API key**.

`[Insert screenshot: AI Career Assistant showing Step 1 Prompt Generator, Step 2 JSON Importer, and Saved Analyses]`

## 11.1 Step 1: Generate a Grounded Prompt
1. Select a **Target Job \*** from your Discover Jobs list (pre-filled if you clicked **Prepare with AI** from Saved Jobs).
2. Optionally choose a **Selected Resume** (its title, role category, filename, and description are included in the prompt).
3. Click **View Example JSON Format** if you want to inspect the exact expected structure before starting.
4. Click **Generate Claude.ai Prompt**.
5. CareerPilot builds a strict prompt embedding your real profile, verified skills, resume metadata, and job requirements, along with 5 integrity rules instructing Claude **never** to invent degrees, jobs, skills, or metrics you do not have.
6. Click **Copy Prompt**, open [Claude.ai](https://claude.ai) in another tab, paste the prompt, and send it.

## 11.2 Step 2: Paste & Validate Claude's JSON Response
1. Copy the entire JSON response returned by Claude.ai.
2. Paste it into the textarea under **Step 2: Paste & Validate Claude JSON Response**. (CareerPilot automatically strips surrounding ```` ```json ```` markdown fences if Claude included them.)
3. Click **Validate & Import Analysis**.
4. CareerPilot validates the JSON strictly using `importedAiAnalysisSchema` (Zod) and saves it to the `ai_analysis` table.

## 11.3 Step 3: Review Imported Preparation & Drafts
Once imported (or selected from **Saved Analyses** on the left), you can review:
- **Eligibility Verdict & Compatibility Summary**
- **Matching Skills vs. Missing Skills**
- **Resume & Project Suggestions**
- **Technical & HR Preparation Questions** (with `focus_area`, `what_interviewer_looks_for`, and HR `guidance`)
- **Draft Application Message:** Carefully review and personalize this draft before sending it to a recruiter—never send unreviewed text blindly.
- **Learning Roadmap:** Prioritized (`High`, `Medium`, `Low`) action steps for missing skills.

## 11.4 Troubleshooting AI JSON Import Errors
- **`The pasted AI response is not valid JSON...`:** You copied conversational text before or after the JSON object, or Claude truncated the output. Ask Claude: *"Return ONLY valid JSON with no extra text before or after, matching the exact schema."*
- **`JSON structure validation failed at "..."`:** Check which field failed:
  - `eligibility_assessment.verdict` must be exactly one of: `Eligible`, `Possibly Eligible`, `Not Eligible`, or `Insufficient Information`.
  - `compatibility_analysis.summary` and `customized_application_message` must be at least 10 characters long.
  - `learning_roadmap[].priority` must be `High`, `Medium`, or `Low`, with at least 1 item in `action_steps`.

---

# Part 12: Follow-Up Reminders

Open **Follow-ups** (`/dashboard/follow-ups`) from the sidebar.

`[Insert screenshot: Follow-ups page showing Schedule Reminder form and Today's/Upcoming/Overdue/Completed tabs]`

## 12.1 Scheduling a Follow-Up Reminder
1. Enter a **Reminder Title \*** (min 2 chars, e.g., `Follow up with VerveLogic recruiter`).
2. Select a **Reminder Type** (7 supported types):
   - `Application follow-up`
   - `Recruiter contact`
   - `Assessment deadline`
   - `Interview preparation`
   - `Resume improvement`
   - `Skill learning`
   - `Job application deadline`
3. Optionally link a **Related Application**.
4. Choose **Date \***, **Time**, **Priority** (`Low`, `Medium`, `High`), and **Description**.
5. Click **+ Add Reminder**. CareerPilot also creates an in-dashboard notification (`Reminder Scheduled`).

## 12.2 Filtering & Completing Reminders
Switch among the five filter tabs:
- **All:** Every reminder (incomplete first, sorted by earliest date/time).
- **Today's:** Open reminders scheduled for today's date.
- **Upcoming:** Open reminders scheduled after today.
- **Overdue:** Open reminders whose date has passed (highlighted with `· Overdue` and red date text).
- **Completed:** Finished reminders (shown with green checkmark and strikethrough title).

Click the circle icon on the left of any reminder to toggle completion, or click the red trash icon to delete it.

## 12.3 Practical Recruiter Follow-Up Example
- **Title:** `Send polite 7-day check-in to VerveLogic HR`
- **Type:** `Application follow-up`
- **Related Application:** `Junior Software Developer — VerveLogic Labs`
- **Date:** `2026-05-15` | **Time:** `10:00` | **Priority:** `High`
- **Description:** `Reply on initial email thread referencing Java/MySQL project link.`

---

# Part 13: Interview Management

Open **Interviews** (`/dashboard/interviews`) from the sidebar.

`[Insert screenshot: Interviews page showing scheduled round cards and Schedule Interview modal]`

## 13.1 Scheduling an Interview Round
1. Click **+ Schedule Interview**.
2. Optionally pick an existing record in **Link to Application (Optional)**—selecting an application automatically fills **Company \*** and **Position \***.
3. Choose **Round**:
   - `Aptitude`, `Coding Assessment`, `Technical Round`, `Managerial Round`, `HR Round`, `Final Discussion`.
4. Set **Outcome** (`Scheduled`, `Completed`, `Passed`, `Rejected`, `Rescheduled`, `Cancelled`), **Date \***, **Time**, and **Mode** (`Online`, `In-Person`, `Phone`).
5. Fill in **Meeting Link / Location**, **Recruiter / Interviewer Details**, **Preparation Notes**, and (after the round) **Post-Interview Feedback**.
6. Click **Save Interview**. Creating an interview automatically adds an **Interview Scheduled** entry to your **Notifications** feed.

## 13.2 Logging Post-Interview Feedback
After finishing an interview, click **Edit / Feedback** on the card, change **Outcome** (e.g., `Passed`, `Completed`, or `Rejected`), record concrete questions asked or gaps noticed in **Post-Interview Feedback**, and click **Save Interview**.

## 13.3 Practical Technical Round Example
- **Linked Application:** `Junior Software Developer — VerveLogic Labs`
- **Round:** `Technical Round` | **Outcome:** `Scheduled`
- **Date / Time / Mode:** `2026-05-19`, `11:00`, `Online`
- **Meeting Link:** `https://meet.example.com/verve-tech-round`
- **Preparation Notes:** `Review MySQL joins, parameterized queries, Java collections, and REST idempotency (PUT vs PATCH).`

---

# Part 14: Career Analytics & Insights

Open **Career Analytics** (`/dashboard/analytics`) from the sidebar. Every number and chart is computed directly from your database records using SQL aggregations and rendered with Recharts.

`[Insert screenshot: Career Analytics page showing Summary Strip and 4 Recharts/summary panels]`

## 14.1 Summary Strip
Shows four quick totals at the top: **Total Saved Jobs**, **Total Applications**, **Interviews Scheduled**, and **Offers / Rejections**.

## 14.2 Analytical Charts & Panels
1. **Applications by Month (Bar Chart):** Groups your `applications` by `YYYY-MM` based on `application_date` so you can verify steady weekly/monthly effort.
2. **Application Status Distribution (Pie Chart):** Shows how your current applications split across all active and closed pipeline stages.
3. **Interview Conversion Pipeline (Bar Chart):** Tracks applications that have progressed beyond draft stages (`Interested`, `Shortlisted`, `Ready to Apply`) through four funnel bars:
   - `Applied` (all submitted/active/closed applications)
   - `Assessment+` (`Assessment`, `Technical Interview`, `HR Interview`, `Offer`)
   - `Interview` (`Technical Interview`, `HR Interview`, `Offer`)
   - `Offers` (`Offer`)
4. **Applications by Job Role & Recorded Rejection Reasons:**
   - Top 8 `position_title` roles you apply to most frequently.
   - Count of logged rejection categories from `rejection_reasons`, helping you pinpoint whether rejections stem from `Skills Gap`, `Assessment Score`, `Technical Interview`, or `No Response`.

---

# Part 15: Skill Demand Tracker

Scroll down on **Career Analytics** (`/dashboard/analytics`) to find **Skill Demand Tracker (Calculated From Stored Jobs)**.

`[Insert screenshot: Skill Demand Tracker table comparing job demand against your proficiency level]`

## 15.1 How Demand Is Calculated
- CareerPilot scans `job_skills` across all job records visible to you (both your personal jobs and seeded demo jobs).
- It counts how many distinct jobs request each skill (**Jobs Requesting**), compares that count against the highest-requested skill (`maxCount`), and assigns a **Job Demand** band:
  - `High`: Requested in >= 66% of the maximum job-count skill.
  - `Medium`: Requested in >= 33% and < 66%.
  - `Low`: Below 33%.
  - `Recorded`: Shown when `maxCount <= 1` (not enough jobs stored yet for relative tiers).
- If a skill appears in jobs matching your **Preferred Job Roles** from **My Profile**, it is tagged `· Preferred Role`.

## 15.2 Understanding Recommendations
| Your Level | Job Demand | System Recommendation | Meaning |
| :--- | :--- | :--- | :--- |
| `Missing` | `High` | **Learn Priority** | High-demand skill missing from your profile; prioritize learning it next. |
| `Missing` | `Medium` / `Low` / `Recorded` | **Consider Learning** | Appears in fewer stored roles; learn if targeting those specific jobs. |
| `Beginner` | Any | **Improve** | You have foundational exposure; build a small project to reach Intermediate. |
| `Intermediate` | `High` | **Practice** | Solid start on a high-demand skill; sharpen interview readiness. |
| `Intermediate` | `Medium` / `Low` | **Improve** | Continue deepening practical depth. |
| `Advanced` / `Expert` | Any | **Maintain** | Strong alignment; keep sharp for technical interviews. |

## 15.3 Practical Example: Choosing What to Study Next
Suppose you have 6 backend/full-stack jobs saved or imported. Five request `Git` and `SQL` (`High` demand), four request `Spring Boot` (`High` demand), and two request `Docker` (`Medium` demand). If your profile lists `Java (Advanced)`, `SQL (Intermediate)`, `Git (Intermediate)`, and is missing `Spring Boot` and `Docker`, the tracker marks `Spring Boot` as **Missing -> Learn Priority**, `SQL` and `Git` as **Practice**, and `Docker` as **Consider Learning**.

---

# Part 16: Notifications & Settings

## 16.1 Notifications (`/dashboard/notifications`)
CareerPilot provides an **in-dashboard notification feed** (note: outbound email, SMS, and browser push notifications are **Unavailable / Planned Feature**).

- **Automatic Notification Triggers:**
  1. Registering a new account (`Welcome to CareerPilot`).
  2. Creating a reminder in **Follow-ups** (`Reminder Scheduled`).
  3. Scheduling an interview in **Interviews** (`Interview Scheduled`).
- **Managing Notifications:** Click the bell icon in the top header (or **Notifications** in the sidebar, which shows the unread count badge). Click **Mark Read** on an individual item or **Mark All Read** at the top right.

## 16.2 Settings & Environment (`/dashboard/settings`)
The **Settings & Environment** screen displays three diagnostic cards:
1. **Session Details:** Shows whether you are in `Authenticated Candidate` or `UI Preview Mode (No Database Connected)`, your account email, and confirms auth uses an **In-memory JWT Bearer token (never stored in browser storage)**.
2. **MySQL 8 / TiDB Cloud Connectivity:** Shows live connection status (`Connected` / `Not Connected`), detected provider (`MySQL 8` or `TiDB Cloud MySQL`), TLS/SSL status (`Enabled (TLSv1.2+)` or `Disabled`), and a **Re-check Connection** button (`GET /api/health`).
3. **Connecting TiDB Cloud MySQL Later:** Displays the exact `.env` template (`DB_HOST`, `DB_PORT=4000`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=careerpilot`, `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED=true`) and instructions to run `database/schema.sql` and `database/seed.sql`.

---

# Part 17: Complete End-to-End Workflow (Day 1 to Day 6+)

Follow this 6+ day realistic fresher workflow to get the full benefit of CareerPilot:

- **Day 1 — Account, Profile & Skill Baseline:**
  1. Register at `/register` and sign in.
  2. Open **My Profile**, complete all 16 completion fields (graduation year, CGPA, `0` months experience, preferred locations, preferred roles, GitHub/LinkedIn, career summary), and reach **100% Profile Completion**.
  3. Open **My Skills** and add 6–10 honest skills from the catalog (plus any custom tools).
- **Day 2 — Tailored Resumes & Job Shortlisting:**
  1. Open **Resume Manager** and upload two or three role-specific PDF resumes (e.g., Backend Java, Frontend React); set your primary one as **Default**.
  2. Open **Discover Jobs**, filter by **Fresher-friendly only**, paste 3–5 real job descriptions into **Quick Import -> Extract Structured Fields**, review carefully, and **Save** the best ones.
- **Day 3 — Eligibility & Risk Filtering:**
  1. Open **Saved Jobs** and click **Analyze** on each shortlisted role.
  2. Skip any posting showing **Potential Risk Indicators** (fees/PII requests) or **Not Eligible** (e.g., hidden 24-month experience minimum).
  3. Shortlist roles scoring `72+` (`Eligible`) or `52–71` (`Possibly Eligible`).
- **Day 4 — AI Prep & Strategic Application:**
  1. On **Saved Jobs**, click **Prepare with AI** on your top match -> **Generate Claude.ai Prompt**.
  2. Run the prompt on Claude.ai, paste the JSON back into Step 2, and study the resume suggestions and technical questions.
  3. Refine your resume if needed, apply on the company's official career portal, and record the application in **My Applications** as `Applied`, linking the exact resume used and setting a 7-day **Follow-Up Date** (which auto-creates a reminder).
- **Day 5 — Follow-Up & Interview Scheduling:**
  1. Check **Overview** and **Follow-ups** (`Today's` / `Overdue`) daily.
  2. When invited to a coding test or interview, move the Kanban card to `Assessment` or `Technical Interview` and log the session in **Interviews** with meeting link and prep notes.
- **Day 6+ — Post-Interview Reflection & Skill Gap Closure:**
  1. Update interview **Outcome** and **Post-Interview Feedback** in **Interviews**.
  2. If an application is marked `Rejected`, always pick a **Rejection Category** and note what went wrong.
  3. Open **Career Analytics** to inspect your conversion funnel, rejection categories, and **Skill Demand Tracker** (`Learn Priority` skills) so next week's study directly addresses recurring market demand.

---

# Part 18: Troubleshooting Guide

For the full 19-scenario reference (also available standalone in `/docs/TROUBLESHOOTING.md`), check the most common issues below:

| Issue | Primary Cause | Quick Resolution |
| :--- | :--- | :--- |
| **Page won't load / server down** | Dev/API server not running on port 3000 or proxy blocked | Run `npm run dev` (local), verify port 3000 is free, check `/api/health`. |
| **Database connection failed / 503** | `.env` missing MySQL credentials or wrong port/SSL | Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`; import `schema.sql`. |
| **Unexpected logout on refresh** | JWT is stored strictly in memory for security | Sign back in at `/login` (expected behavior, not a bug). |
| **Eligibility score lower than expected** | `Beginner` skills only get 65% credit, city mismatch, or higher `min_experience_months` | Update skill proficiency honestly, add **Preferred Job Locations** in **My Profile**, verify job's `min_experience_months`. |
| **"Insufficient Information" verdict** | Candidate has 0 recorded skills, OR job has 0 skills and no experience field | Add skills in **My Skills** and ensure Required Skills or Experience is populated on the job. |
| **Resume upload rejected** | File isn't `.pdf`/`.docx` or exceeds **5 MB** | Export as PDF or DOCX under 5 MB; check `MAX_FILE_SIZE_MB`. |
| **Resume download 404** | Ephemeral server disk wiped local `./backend/uploads` | Re-upload locally or attach persistent disk/object storage in production. |
| **AI JSON import fails** | Malformed JSON, extra commentary, or invalid `verdict`/`priority` enum | Ensure valid JSON matching **View Example JSON Format** (`Eligible`/`Possibly Eligible`/`Not Eligible`/`Insufficient Information`). |
| **Duplicate job warning (409)** | Matching `normalized_title` and `company_name` already exists | Click **Save Anyway** only if intentional, otherwise update the existing record. |
| **Rate limit exceeded (429)** | Over 400 API requests in 15 minutes from same IP | Pause briefly before retrying. |

See `/docs/TROUBLESHOOTING.md` for all **19 detailed troubleshooting cases** with Cause, Identification, Step-by-Step Fix, and Support Guidance.

---

# Part 19: Security, Privacy & Best Practices

- **Authentication & Passwords:** Passwords are hashed using `bcrypt` (12 salt rounds). JWTs expire after 7 days and are held **only in browser memory**—never stored in `localStorage`, `sessionStorage`, or non-HttpOnly cookies.
- **API & Input Security:** Backend routes enforce Helmet security headers, strict CORS allowlists, global API rate limiting (400 requests per 15 minutes), Zod schema validation on every request body, and parameterized `mysql2` prepared statements (`?` placeholders) to prevent SQL injection. Multi-step operations (registration, job creation with skills, application status updates, resume default toggling) run inside ACID MySQL transactions.
- **Private Resume Access:** Resumes are stored with randomized crypto filenames and checked against `req.user.id` before download or deletion.
- **Protecting Yourself in Job Searches:** Never share Aadhaar/PAN copies, bank PINs, OTPs, or pay registration/security deposits to apply for a job. Always cross-check external apply links with the employer's official domain.
- **Ethical AI Use:** Always review and personalize generated application messages so every claim accurately reflects projects and skills you can defend in an interview.

---

# Part 20: Frequently Asked Questions (FAQ)

*(Full 25+ question standalone version also available in `/docs/FAQ.md`.)*

1. **Is CareerPilot free to use?** Yes. CareerPilot is self-hosted and free for individual candidates with no paid AI API key required.
2. **Do I need a MySQL database right away?** You need MySQL 8 or TiDB Cloud to register, log in, and save data permanently. Without a database, you can still inspect all 14 dashboard screens via **UI Preview Mode** (`Inspect Dashboard UI (No Database Mode)`).
3. **Does CareerPilot support TiDB Cloud MySQL?** Yes. Setting `DB_PORT=4000` or a `*.tidbcloud.com` host automatically enables `TLSv1.2+` in `backend/config/db.js`.
4. **Why did I get signed out when I refreshed the browser?** For XSS security, CareerPilot stores your JWT in memory instead of browser storage. Simply sign in again after refreshing.
5. **How do I reset a forgotten password?** Self-service email password resets are unavailable without external SMTP setup. Self-hosted admins can update `password_hash` in the `users` table with a new `bcrypt` hash.
6. **Does CareerPilot automatically scrape LinkedIn or Naukri?** No. You add jobs manually, via **Quick Import** (pasting raw JD text), or via external career links.
7. **Are the jobs I see on first login real companies?** Jobs marked **Demonstration Record** (such as `Northbridge Systems (Demo)`) come from `database/seed.sql` strictly as examples.
8. **How is Profile Completion calculated?** It measures how many of 16 designated fields in **My Profile** are filled (`Math.round((filled / 16) * 100)`).
9. **What does the Eligibility Score mean—is it my chance of getting hired?** No. It is a transparent requirement alignment check (50% Skills, 25% Experience, 15% Location, 10% Technology), not a hiring probability.
10. **Why do Beginner skills reduce my score?** Required skills rated `Beginner` count as partial matches (65% credit) to reflect that entry-level interviews expect working familiarity.
11. **What happens if a job doesn't list required skills or salary?** Missing fields are not falsely treated as mismatches; missing salary is flagged transparently under **Job Verification -> Missing Information**.
12. **Can CareerPilot guarantee a job is genuine?** No. It surfaces completeness checks and risk warnings (like fee requests or >60-day age) so you can verify postings yourself.
13. **What file types and sizes work in Resume Manager?** Only `.pdf` and `.docx` files up to **5 MB** per file.
14. **Does CareerPilot read text inside my uploaded PDF resume automatically?** No. Automated PDF/DOCX text extraction is currently unavailable; use your **Description / Notes** field and **My Skills** list.
15. **Do I need a paid Claude API key for the AI Career Assistant?** No. You copy the generated prompt into Claude.ai in your browser and paste the JSON output back into CareerPilot.
16. **Can I use ChatGPT or Gemini instead of Claude.ai with the prompt?** Yes, as long as the assistant returns strict JSON matching the schema shown under **View Example JSON Format**.
17. **What happens when I enter a Follow-Up Date while creating an application?** CareerPilot automatically creates a matching **Application follow-up** reminder in **Follow-ups**.
18. **How do I drag and drop applications across stages?** Open **My Applications** and switch from **Table View** to **Kanban View** in the top right.
19. **Will CareerPilot email me when a follow-up is due?** No. Notifications are **in-dashboard only**; outbound email and push alerts are planned/unavailable.
20. **How does the Skill Demand Tracker decide "Learn Priority"?** Skills requested in >=66% of top job demand (`High`) that are `Missing` from your **My Skills** profile receive **Learn Priority**.
21. **Can placement coordinators or admins manage cohorts in the UI?** Not yet—the `admin` and `coordinator` database roles and `requireRole` middleware exist as scaffolding, while dedicated Admin/Coordinator portals remain a **Planned Feature**.
22. **Why did a resume download fail after redeploying?** Uploaded files reside on local server disk unless persistent storage or cloud object storage is configured.
23. **Can I export my applications to CSV/Excel?** Not from the UI yet—you can query/export directly from MySQL or await planned export endpoints.
24. **Why does Quick Import miss a skill from my pasted JD?** The parser matches against existing names in the `skills` database table; add custom or missing skills manually in the job form.
25. **Who can see my applications, notes, and resumes?** Only your authenticated account (`user_id` ownership is enforced on every query and file download).

---

# Part 21: Glossary

- **Alignment Score:** The 0–100 score computed by the Fresher Eligibility Analyzer across Skills (50%), Experience (25%), Location (15%), and Technology (10%).
- **Application Event (`application_events`):** An immutable audit log entry recorded whenever an application is created or changes status.
- **bcrypt:** A slow, salted password-hashing algorithm used by CareerPilot (cost factor 12) so plaintext passwords are never stored.
- **Demonstration Record (`is_demo = 1`):** Sample company/job records seeded by `database/seed.sql` for exploration, clearly separated from user-created records.
- **Fresher:** A recent graduate or entry-level candidate with 0 (or minimal) full-time industry experience.
- **JWT (JSON Web Token):** A signed token verifying your authenticated session on API requests, kept strictly in memory in CareerPilot.
- **Kanban View:** A column-based visual board representing all 10 application pipeline stages with drag-and-drop updates.
- **Preferred Skill:** A "nice-to-have" skill on a job record (weighted 20% of the Skills score when required skills exist).
- **Quick Import (`parse-jd`):** Built-in heuristic extractor that parses pasted raw job descriptions into structured fields and catalog skills.
- **Rejection Category:** One of 8 structured tags (e.g., `Skills Gap`, `Assessment Score`) attached to `Rejected` applications for pattern analytics.
- **Required Skill:** A mandatory skill on a job record (weighted 80% of the Skills score).
- **Risk Indicator:** A warning surfaced by Job Verification (such as missing salary, >60-day age, non-HTTPS link, or fee/PII mentions).
- **Skill Demand Band:** `High` (>=66%), `Medium` (>=33%), `Low`, or `Recorded`, calculated from job frequency across stored jobs.
- **TiDB Cloud:** A serverless/dedicated MySQL-compatible cloud database supported natively with automatic TLSv1.2+ in CareerPilot.
- **Transaction (`withTransaction`):** A database guarantee ensuring multi-step writes succeed completely or roll back cleanly together.
- **UI Preview Mode:** Read-only dashboard inspection mode available from `/login` and `/register` when no MySQL database is connected.
- **Work Mode:** Whether a role is `On-site`, `Hybrid`, `Remote`, or `Unspecified`.
- **Zod Validation:** Strict schema verification ensuring incoming forms and imported Claude.ai JSON follow required types and limits.

---

# Part 22: Quick Reference Guide

## 22.1 Sidebar Route Directory
| Sidebar Label | URL Path | Core Action |
| :--- | :--- | :--- |
| **Overview** | `/dashboard` | Check KPIs, Insights, Recent Apps, Open Reminders |
| **My Profile** | `/dashboard/profile` | Maintain 16 completion fields + GitHub/Portfolio + Experience |
| **My Skills** | `/dashboard/skills` | Add catalog/custom skills + Proficiency + Years |
| **Discover Jobs** | `/dashboard/jobs` | Filter 11 criteria, Quick Import JD, Add/Save/Track jobs |
| **Saved Jobs** | `/dashboard/saved-jobs` | Shortlist -> **Analyze** or **Prepare with AI** |
| **Job Analyzer** | `/dashboard/analyzer` | Check 50/25/15/10 Eligibility & Posting Risk Indicators |
| **My Applications** | `/dashboard/applications` | Table / Kanban pipeline, Link Resume, Log Rejections & History |
| **Resume Manager** | `/dashboard/resumes` | Upload private PDF/DOCX (<= 5 MB), Set Default |
| **AI Career Assistant** | `/dashboard/ai-assistant` | Generate Claude.ai Prompt -> Import/Validate JSON Prep |
| **Follow-ups** | `/dashboard/follow-ups` | Filter `Today's`, `Upcoming`, `Overdue`, `Completed` tasks |
| **Interviews** | `/dashboard/interviews` | Schedule rounds, log meeting links, prep notes & feedback |
| **Career Analytics** | `/dashboard/analytics` | Monthly/Status/Conversion charts + Rejection & Skill Demand Tracker |
| **Notifications** | `/dashboard/notifications` | Read account, reminder, and interview alerts |
| **Settings** | `/dashboard/settings` | Inspect session mode & MySQL/TiDB Cloud connection status |

## 22.2 Weekly Strategic Checklist
- **Daily (5 min):** Check **Overview** -> **Open Follow-Up Reminders** and **Follow-ups -> Today's / Overdue**; move Kanban cards for any recruiter updates.
- **Per Job (10 min):** Paste JD in **Discover Jobs** -> Run **Job Analyzer** -> Check **Job Verification** -> Prepare with **AI Career Assistant** -> Link tailored resume in **My Applications** with a 7-day follow-up date.
- **Weekly (20 min):** Open **Career Analytics** -> Review Rejection Categories & **Skill Demand Tracker** -> Practice top `Learn Priority` skill -> Update **My Skills** proficiency when ready.

> **Planned & Unavailable Summary:** Automated email password resets, outbound email/push reminder alerts, automated PDF/DOCX text parsing, live external job-board scraping, and Admin/Placement Coordinator portals are currently **Planned Feature** or **Unavailable** (see `/docs/FEATURE_STATUS.md`).
