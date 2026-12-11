# CareerPilot — Detailed Troubleshooting Guide

This guide covers **19 real-world issues** grounded directly in CareerPilot's frontend, backend API, validation schemas, file uploads, and MySQL 8 / TiDB Cloud behavior.

---

## 1. Application Does Not Open in Browser
- **Cause:** The Node/Express + Vite server (`npm run dev` or `npm start`) is not running, port `3000` is occupied, or a firewall/proxy is blocking access.
- **How to identify:** Browser displays `ERR_CONNECTION_REFUSED`, infinite spinner, or blank page.
- **Step-by-step solution:**
  1. Confirm the server is running via `npm run dev` (local) on port `3000`.
  2. Check terminal logs for port conflicts (`EADDRINUSE`) or missing dependencies (`npm install`).
  3. Test `http://localhost:3000/api/health` directly in your browser to confirm Express is responding.
- **When to contact support:** If `npm run dev` exits with module/runtime errors after a clean `npm install`.

## 2. Database Connection Failure (`503 DB_NOT_CONFIGURED` or `503 DB_CONNECTION_ERROR`)
- **Cause:** `.env` lacks `DB_HOST`, `DB_USER`, `DB_NAME` (or `DATABASE_URL`), or MySQL/TiDB rejected the credentials/SSL handshake.
- **How to identify:** Notice banner says *"Database not connected"* or API returns HTTP `503` with `DB_NOT_CONFIGURED` / `DB_CONNECTION_ERROR`.
- **Step-by-step solution:**
  1. Open **Settings** (`/dashboard/settings`) and inspect **MySQL 8 / TiDB Cloud Connectivity**.
  2. Verify `.env` matches `.env.example`:
     - **Local MySQL 8:** `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_SSL=false`
     - **TiDB Cloud:** `DB_HOST=gateway01.<region>.prod.aws.tidbcloud.com`, `DB_PORT=4000`, `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED=true`
  3. Ensure you imported `database/schema.sql` and `database/seed.sql` into the target database (`DB_NAME=careerpilot`).
  4. Restart the server and click **Re-check Connection** in **Settings**.
- **When to contact support:** If credentials and firewall IP allowlists are verified in TiDB/MySQL yet TLS errors persist.

## 3. Accidentally Testing Writes in UI Preview Mode (`503 DB_NOT_CONFIGURED`)
- **Cause:** You entered via **Inspect Dashboard UI (No Database Mode)**, where `GET` requests return honest empty states and all `POST`/`PUT`/`DELETE` requests are blocked.
- **How to identify:** Top banner reads *"Frontend UI Preview Mode: Exploring dashboard screens without database credentials"* and save buttons show *"Database is not connected (UI Preview Mode)..."*.
- **Step-by-step solution:**
  1. Connect a local MySQL 8 or TiDB Cloud database in `.env` and restart the server.
  2. Click **Exit UI Preview** at the bottom of the sidebar, register at `/register`, and sign in normally.
- **When to contact support:** Only if connected DB health still shows `Not Connected` in **Settings**.

## 4. Registration Fails ("Email Exists" or Validation Error)
- **Cause:** Email already registered (`409 EMAIL_EXISTS`), Full Name < 2 chars, invalid email format, Password < 8 chars, or mismatched Confirm Password.
- **How to identify:** Red alert box above the registration form or inline field errors under inputs.
- **Step-by-step solution:**
  1. If email already exists, go to `/login` and sign in instead.
  2. Check that **Password** is 8–128 characters and matches **Confirm Password** identically.
- **When to contact support:** If `EMAIL_EXISTS` occurs for an email you have never registered on your shared instance.

## 5. Login Fails (`401 INVALID_CREDENTIALS` or `403 ACCOUNT_INACTIVE`)
- **Cause:** Typo in email/password, wrong case in password, or `is_active = 0` on the user row.
- **How to identify:** Red alert banner displays `Invalid email or password.` or `This account is inactive. Please contact support.`.
- **Step-by-step solution:**
  1. Re-enter email and password carefully (check Caps Lock).
  2. If you forgot your password on a self-hosted MySQL database, follow `/forgot-password` to generate a new `bcrypt` hash and update `users.password_hash`.
  3. If inactive, ask your database admin to set `is_active = 1`.
- **When to contact support:** If you do not have direct SQL access to reset your password hash or reactivate your account.

## 6. Unexpected Logout on Browser Refresh (`401 INVALID_TOKEN` / Redirect to `/login`)
- **Cause:** CareerPilot holds JWTs strictly in memory (`authTokenInMemory`)—never in `localStorage`—to protect against XSS token theft. Refreshing or closing the tab clears memory; tokens also expire after 7 days.
- **How to identify:** Reloading `/dashboard/...` redirects you to `/login`.
- **Step-by-step solution:**
  1. Sign back in at `/login`. Avoid refreshing mid-form before clicking **Save**.
- **When to contact support:** Only if you are logged out repeatedly *without* refreshing or waiting 7 days.

## 7. Profile Completion Percentage Not Reaching 100%
- **Cause:** One or more of the **16 tracked completion fields** in `candidate_profiles` are still blank, or you edited `github_url`/`portfolio_url`/`state` (which are saved but not part of the 16-field denominator).
- **How to identify:** Progress bar on **My Profile** shows `< 100%` after clicking **Save Profile**.
- **Step-by-step solution:**
  1. Confirm all 16 tracked fields are non-empty: `full_name`, `phone`, `city`, `country`, `preferred_locations`, `graduation_degree`, `branch`, `college_name`, `graduation_year`, `cgpa_percentage`, `preferred_roles`, `preferred_employment_type`, `work_mode`, `expected_salary`, `linkedin_url`, and `summary`.
  2. Ensure URLs begin with `http://` or `https://` so Zod validation does not reject the save.
  3. Click **Save Profile** again.
- **When to contact support:** If all 16 fields save with a success toast yet the bar stays below `100%`.

## 8. Cannot Add Duplicate Skill (`409` Conflict) or Find Skill in Catalog
- **Cause:** A skill already in **Your Recorded Skills** is hidden from the catalog search (`409` if submitted twice); niche tools may not be in the 34 seeded catalog items.
- **How to identify:** Toast shows `This skill is already in your profile...` or catalog shows *"No matching skills left in the catalog"*.
- **Step-by-step solution:**
  1. To change level or years for an existing skill, scroll to **Your Recorded Skills** and edit it inline.
  2. For a tool missing from the catalog, enter it in **Add Custom Skill** on the right.
- **When to contact support:** If a newly added custom skill fails to appear after reload.

## 9. Job Description Quick Import Misses Fields or Skills
- **Cause:** `parseJobDescriptionText` uses heuristic regex and matches only skills already present in the `skills` table; unstructured text without `Company:`/`Location:` labels leaves those inputs blank rather than guessing.
- **How to identify:** Clicking **Extract Structured Fields** leaves **Company Name**, **Location**, or a niche skill blank.
- **Step-by-step solution:**
  1. Paste at least 20 characters of JD text; include `Role:`, `Company:`, and `Location:` lines if known.
  2. Manually fill **Company Name \***, **Salary**, **Apply Link**, and add any missed skills in **Required Skills** / **Preferred Skills** (comma-separated) before clicking **Save Job Record**.
- **When to contact support:** Never an error—this is intentional anti-fabrication behavior.

## 10. Duplicate Job Warning (`409 POSSIBLE_DUPLICATE`)
- **Cause:** A job with the same normalized title and company name already exists in your workspace or seeded demo records.
- **How to identify:** Orange warning inside the Add/Import modal: *"A similar job (...) already exists. Confirm if you want to create a duplicate."*
- **Step-by-step solution:**
  1. Cancel and edit/analyze the existing job record if it's the same role.
  2. Click **Save Anyway** if it is a genuinely separate opening (e.g., different location or team).
- **When to contact support:** Only if duplicates appear when no matching record exists.

## 11. Eligibility Score Lower Than Expected
- **Cause:** Required skills listed at `Beginner` only receive `0.65` partial credit; `Preferred Locations` doesn't include the job city; `min_experience_months` exceeds your profile's `experience_months`; or **Graduation Year** falls outside the job's window.
- **How to identify:** **Job Analyzer** shows a lower score or `Possibly Eligible` / `Not Eligible`.
- **Step-by-step solution:**
  1. Read each component's explanation under the 50/25/15/10 breakdown.
  2. Upgrade any genuinely stronger skills in **My Skills**, add target cities to **Preferred Job Locations** in **My Profile**, and verify your **Total Experience (Months)** and **Graduation Year**.
- **When to contact support:** If a score contradicts the printed 50/25/15/10 explanations.

## 12. Analyzer Shows "Insufficient Information"
- **Cause:** Either your **My Skills** list is empty (`0` skills), OR the job record has `0` structured skills AND no stated experience (`min_experience_months` and `experience_text` are both empty).
- **How to identify:** Eligibility Result reads `Insufficient Information` with recommendation `Contact recruiter for clarification`.
- **Step-by-step solution:**
  1. Add your skills in **My Skills**.
  2. Ensure the job record has **Required Skills** and/or **Min Experience (Months)** populated.
- **When to contact support:** Not an error—honest safeguard against false rejections.

## 13. Resume Upload Rejected (`400 INVALID_FILE_TYPE` or `FILE_TOO_LARGE`)
- **Cause:** File is not `.pdf`/`.docx` (e.g., `.doc`, `.png`, `.txt`) or exceeds **5 MB** (`MAX_FILE_SIZE_MB=5`).
- **How to identify:** Error toast: `Only PDF (.pdf) and Word (.docx) resume files are allowed.` or `Uploaded file exceeds the 5 MB size limit.`.
- **Step-by-step solution:**
  1. Export your resume as PDF or DOCX.
  2. Compress embedded images or remove heavy graphics to stay under 5 MB, then re-upload.
- **When to contact support:** If a valid PDF under 5 MB fails due to server disk permissions (`UPLOAD_DIR`).

## 14. Resume Download Returns 404 ("No Longer Present on Local Server Storage")
- **Cause:** The file metadata exists in MySQL, but the hosting container's ephemeral disk cleared `./backend/uploads` after a restart or redeploy.
- **How to identify:** Clicking **Download** shows: *"The uploaded file is no longer present on local server storage. Configure persistent object storage for production deployments."*
- **Step-by-step solution:**
  1. Re-upload the resume file in **Resume Manager**.
  2. For cloud deployments, mount a persistent disk volume at `UPLOAD_DIR` or integrate S3/GCS object storage.
- **When to contact support:** Ask your deployment administrator to verify persistent volume configuration.

## 15. AI JSON Validation / Import Fails (`400 INVALID_JSON` or `INVALID_ANALYSIS_SCHEMA`)
- **Cause:** Extra text outside the JSON object, cut-off output, wrong enum strings (`verdict` or `priority`), or missing required fields like `customized_application_message`.
- **How to identify:** Red error toast citing `INVALID_JSON` or `JSON structure validation failed at "<field>": ...`.
- **Step-by-step solution:**
  1. Click **View Example JSON Format** in **AI Career Assistant** and verify your JSON matches every top-level key.
  2. Ensure `eligibility_assessment.verdict` is strictly one of: `Eligible`, `Possibly Eligible`, `Not Eligible`, `Insufficient Information`.
  3. Ensure `learning_roadmap[].priority` is `High`, `Medium`, or `Low` with non-empty `action_steps`.
  4. Ask Claude.ai: *"Regenerate strictly as valid JSON only, with all required keys and no extra commentary."*
- **When to contact support:** If exact sample JSON from **View Example JSON Format** fails validation.

## 16. Kanban Drag-and-Drop Does Not Move Card
- **Cause:** Browser touch drag limitation on mobile/tablet, dropped outside column boundaries, or `429`/network error.
- **How to identify:** Card snaps back to original column after releasing.
- **Step-by-step solution:**
  1. Drag the card directly onto the target status column body.
  2. On mobile or touch devices, switch to **Table View** and use the inline **Status** dropdown or open **Edit** to change the status reliably.
- **When to contact support:** Only if Table View dropdown updates also return HTTP `500`.

## 17. Missing Charts or Empty Skill Demand Tracker in Career Analytics
- **Cause:** No `applications` exist yet for monthly/status/conversion charts, no `rejection_reasons` are logged, or no jobs have `job_skills` attached.
- **How to identify:** Analytics cards show `EmptyState` messages (`Not enough application data`, `No job skill demand records yet`).
- **Step-by-step solution:**
  1. Log at least 1–2 applications (move beyond `Interested` to `Applied` to populate the **Interview Conversion Pipeline**).
  2. Tag `Required Skills` on jobs in **Discover Jobs** so **Skill Demand Tracker** can aggregate frequencies.
- **When to contact support:** Only if data exists in **Discover Jobs** / **My Applications** but **Career Analytics** still shows empty states.

## 18. Reminder Emails or Browser Push Alerts Are Not Arriving
- **Cause:** CareerPilot implements **in-dashboard notifications only** (`/dashboard/notifications`). Outbound email (SMTP) and browser push notifications are **Unavailable / Planned Feature**.
- **How to identify:** Reminders appear in **Follow-ups** and **Notifications**, but no email arrives in your inbox.
- **Step-by-step solution:**
  1. Check **Overview -> Open Follow-Up Reminders** and **Follow-ups -> Today's / Overdue** daily.
  2. Manually copy critical interview times into your personal calendar app if external push alerts are needed.
- **When to contact support:** Not a bug; see `/docs/FEATURE_STATUS.md`.

## 19. Rate Limit Exceeded (`429`) or Unexpected CORS Block
- **Cause:** Exceeding `400` API requests within `15` minutes from one IP (`apiLimiter`), or accessing the API from an origin not listed in `CORS_ORIGIN` / `APP_URL`.
- **How to identify:** Error banner reads `Rate limit exceeded. Please pause briefly before making more requests.` or browser console logs a CORS rejection.
- **Step-by-step solution:**
  1. Wait a few minutes before retrying if rate-limited.
  2. For self-hosting on a custom domain/port, add your frontend origin to `CORS_ORIGIN` and `APP_URL` in `.env` and restart the server.
- **When to contact support:** If rate limits trigger under normal single-user browsing.
