# CareerPilot — Frequently Asked Questions (FAQ)

## Account, Access & Database Setup

**1. Is CareerPilot free to use?**
Yes. CareerPilot is designed as a free, self-hosted candidate workspace for students, freshers, and job seekers, with zero paid third-party AI API keys required.

**2. Can I open CareerPilot before configuring a MySQL database?**
Yes. On `/login` or `/register`, click **Inspect Dashboard UI (No Database Mode)** to browse all 14 dashboard screens in read-only **UI Preview Mode**. Empty states are shown honestly, and saving/editing requires connecting MySQL 8 or TiDB Cloud.

**3. Does CareerPilot support TiDB Cloud MySQL as well as local MySQL 8?**
Yes. In `backend/config/db.js`, setting `DB_PORT=4000`, `DB_SSL=true`, or a `*.tidbcloud.com` host automatically enables `TLSv1.2+` encryption for TiDB Cloud Serverless/Dedicated clusters.

**4. Why was I logged out after refreshing the browser tab?**
For stronger XSS security, CareerPilot stores your JWT Bearer token strictly in JavaScript memory (`authTokenInMemory`) and never saves tokens to `localStorage` or `sessionStorage`. Refreshing clears memory, so you simply sign back in at `/login`.

**5. How does Forgot Password work in CareerPilot?**
Self-service password-reset emails are **Unavailable** unless you integrate an external SMTP provider. On `/forgot-password`, CareerPilot guides self-hosted administrators to generate a new `bcrypt` hash and update `password_hash` in the MySQL `users` table.

**6. What happens right after I register a new account?**
CareerPilot wraps user creation, initial `candidate_profiles` creation (`is_fresher = 1`, `experience_months = 0`), and a welcome entry in `notifications` inside one MySQL transaction, then signs you in automatically.

---

## Profile & Skills

**7. How is the Profile Completion percentage calculated?**
`computeProfileCompletion` checks **16 specific fields** in `candidate_profiles` (`full_name`, `phone`, `city`, `country`, `preferred_locations`, `graduation_degree`, `branch`, `college_name`, `graduation_year`, `cgpa_percentage`, `preferred_roles`, `preferred_employment_type`, `work_mode`, `expected_salary`, `linkedin_url`, `summary`) and rounds `(filled / 16) * 100`.

**8. Why should I fill in "Preferred Job Locations" and "Preferred Job Roles"?**
**Preferred Job Locations** directly improves your 15% **Location Compatibility** score in the Eligibility Analyzer. **Preferred Job Roles** lets the **Skill Demand Tracker** highlight skills requested specifically for roles you target (`· Preferred Role`).

**9. What is the difference between Beginner and Intermediate proficiency in My Skills?**
In the Eligibility Analyzer, required skills held at `Intermediate`, `Advanced`, or `Expert` receive full match credit (100%), while `Beginner` skills count as **Partially Matching** (65% credit) to indicate practical reinforcement is recommended.

**10. What if a framework or tool I know isn't in the skill catalog?**
Use the **Add Custom Skill** panel on the right side of **My Skills** (`/dashboard/skills`). Custom skills are added with `is_custom = 1` and immediately count in Eligibility Analysis.

---

## Jobs, Freshers & Eligibility Analyzer

**11. Does CareerPilot scrape LinkedIn, Naukri, or Indeed automatically?**
No. CareerPilot respects third-party terms of service and does not run automated scrapers. You add jobs manually, via **Quick Import** (pasting raw JD text), or via external career links.

**12. Are the sample jobs I see after running `seed.sql` real job openings?**
No. Those three jobs (`Northbridge Systems (Demo)`, `Clearledger Tech (Demo)`, `Gridline Cloud (Demo)`) are marked `is_demo = 1` and labeled **Demonstration Record** in the UI strictly for testing and exploration.

**13. How does the Quick Import JD parser extract fields?**
`parseJobDescriptionText` uses local keyword/pattern matching and checks whole-word matches against your MySQL `skills` table. Always review and adjust **Company Name**, **Apply Link**, **Salary**, and **Preferred Skills** before saving.

**14. How is the Fresher Eligibility Score calculated?**
It sums four transparent components: **Skills Compatibility (50%)**, **Experience Eligibility (25%)**, **Location Compatibility (15%)**, and **Technology Alignment (10%)**. Every component displays an exact fraction and plain-English explanation.

**15. Does an 85/100 Alignment Score guarantee I will get shortlisted?**
No. CareerPilot explicitly states that scores measure **requirement alignment only—never hiring probability**.

**16. Why did the Analyzer say "Insufficient Information" on a job?**
This happens when either your **My Skills** list has 0 skills OR the job record has 0 attached skills and no stated experience requirement. Missing data is never disguised as a mismatch.

**17. How does Job Verification detect suspicious or expired job postings?**
`evaluateJobRiskIndicators` checks for missing company website/recruiter info/salary/apply URL, non-HTTPS apply links, posting dates older than **60 days**, duplicate job titles at the same company, and payment/fee or sensitive PII keywords (`registration fee`, `security deposit`, `aadhaar`, `otp`, etc.).

**18. Can Job Verification guarantee an employer is legitimate?**
No. CareerPilot provides informational completeness and risk indicators only and displays a clear disclaimer on every analysis.

---

## Applications, Resumes & AI Career Assistant

**19. What are the 10 statuses in My Applications?**
`Interested`, `Shortlisted`, `Ready to Apply`, `Applied`, `Assessment`, `Technical Interview`, `HR Interview`, `Offer`, `Rejected`, and `Withdrawn`.

**20. How do I track which resume I sent to each company?**
Upload role-specific resumes in **Resume Manager**, then select the matching **Linked Resume** when creating or editing an application in **My Applications**.

**21. What file types and file sizes does Resume Manager allow?**
Only `.pdf` and `.docx` files up to **5 MB** per upload (`MAX_FILE_SIZE_MB=5`).

**22. Does CareerPilot automatically parse text out of my uploaded PDF resume?**
No. Automated PDF/DOCX text extraction is currently **Unavailable**. Fill in the resume's **Description / Notes** field and keep **My Skills** updated so the AI prompt generator receives accurate details.

**23. Do I need an Anthropic/OpenAI/Gemini API key for the AI Career Assistant?**
No. Step 1 generates a grounded prompt you copy into **Claude.ai** (free web interface) and Step 2 validates and imports Claude's JSON response back into your CareerPilot database.

**24. Can I paste JSON from another LLM besides Claude.ai?**
Yes. Any LLM response that contains valid JSON conforming to the Zod schema shown under **View Example JSON Format** will pass validation and save properly.

---

## Reminders, Interviews, Analytics & Future Roles

**25. Will CareerPilot send me email or mobile push notifications for reminders?**
Not currently. Notifications are **in-dashboard only** (`/dashboard/notifications`). Outbound email and push alerts are planned/unavailable without external SMTP/push infrastructure.

**26. What triggers automatic follow-up reminders or notifications?**
Entering a **Follow-Up Date** while *creating* a new application automatically adds an **Application follow-up** reminder. Registering, creating a reminder, and scheduling an interview each create an in-dashboard notification.

**27. How do Rejection Categories help me in Career Analytics?**
When you change an application to `Rejected` in **Edit Application**, selecting a **Rejection Category** (like `Skills Gap` or `Assessment Score`) populates the **Recorded Rejection Reasons** panel in **Career Analytics** so you can spot patterns instead of guessing.

**28. How does Skill Demand Tracker compute "High" demand and "Learn Priority"?**
It counts how often each skill appears in `job_skills` across stored jobs. Skills at >=66% of the top job count are rated `High` demand; if a `High` demand skill is `Missing` from your **My Skills** profile, its recommendation is **Learn Priority**.

**29. Are Admin or Placement Coordinator dashboards available yet?**
Database enum roles (`candidate`, `admin`, `coordinator`) and `requireRole` middleware exist as architectural scaffolding, but Admin and Placement Coordinator UI portals are currently a **Planned Feature**.
