# CareerPilot Quick Start Guide

**Tagline:** *Your Job Search. Your Strategy. Your Next Opportunity.*

Follow these **12 essential steps** to go from your first sign-in to a complete, strategic job-search workflow.

> **No MySQL database connected yet?** On `/login` or `/register`, click **Inspect Dashboard UI (No Database Mode)** to explore every screen safely in read-only **UI Preview Mode**. Connect MySQL 8 or TiDB Cloud in `.env` whenever you are ready to save records.

---

## Step 1: Register & Sign In
1. Go to `/register` (**Start Your Career Journey**).
2. Enter your **Full Name**, **Email Address**, **Password** (minimum 8 characters), and **Confirm Password**.
3. Click **Start Your Career Journey**. You are signed in automatically and taken to **Career Overview** (`/dashboard`).
*(Returning later? Sign in at `/login`. Note: JWT tokens stay in browser memory only, so refreshing the tab requires signing in again.)*

## Step 2: Complete Your Candidate Profile
1. Click **My Profile** in the left sidebar.
2. Fill in **Personal & Location Details** (especially **Current City** and **Preferred Job Locations**).
3. Under **Education & Experience**, enter your **Graduation Degree**, **Branch**, **Graduation Year**, **CGPA or Percentage**, and keep **Total Experience (Months)** at `0` if you are a fresher.
4. Fill in **Preferred Job Roles** (e.g., `Backend Engineer, Software Developer`), **Expected Salary**, **LinkedIn/GitHub URLs**, and **Career Summary**.
5. Click **Save Profile** and check your **Profile Completion** percentage bar at the top right.

## Step 3: Build Your Technical Skill Matrix
1. Click **My Skills** in the left sidebar.
2. Choose an **Initial Level** (`Beginner`, `Intermediate`, `Advanced`, `Expert`) and **Years**.
3. Search the built-in catalog (e.g., `Java`, `React`, `MySQL`, `Git`) and click **+ Add**, or use **Add Custom Skill** on the right.
4. Keep proficiencies accurate—`Beginner` required skills receive 65% partial credit in Eligibility Analysis.

## Step 4: Upload Role-Specific Resumes
1. Click **Resume Manager** in the left sidebar.
2. Choose a `.pdf` or `.docx` file (max **5 MB**), give it a clear **Display Title** (e.g., `Backend Java Resume v2`), select a **Role Category**, and add a short **Description / Notes**.
3. Check **Mark as default resume** for your primary version and click **Upload Resume**.

## Step 5: Discover or Import a Job Posting
1. Click **Discover Jobs** in the left sidebar.
2. Browse seeded **Demonstration Records** or use the 11 filters (including **Fresher-friendly only** and **Max min-exp (months)**).
3. To add a real role, click **+ Add / Import Job**, paste the raw job description under **Quick Import: Paste Raw Job Description**, and click **Extract Structured Fields**.
4. Review the extracted **Required Skills**, **Preferred Skills**, **Work Mode**, **Salary**, and **Apply Link**, then click **Save Job Record**.

## Step 6: Shortlist Promising Jobs
- Click **Save** on any job card in **Discover Jobs** to bookmark it into **Saved Jobs** (`/dashboard/saved-jobs`) for focused review.

## Step 7: Run the Fresher Eligibility & Risk Analyzer
1. Click **Analyze** on a job card (or open **Job Analyzer**).
2. Inspect the transparent **Alignment Score** breakdown (**50% Skills · 25% Experience · 15% Location · 10% Technology**) and verify **Missing Required Skills** and **Graduation Year Window**.
3. Check the **Job Verification** panel on the right for missing salary, >60-day posting age, or red payment/PII risk warnings before deciding to apply.

## Step 8: Prepare Using the AI Career Assistant (Claude.ai Workflow)
1. Click **Prepare with AI** on a saved job (or open **AI Career Assistant**).
2. Select your **Target Job \*** and optional **Selected Resume**, then click **Generate Claude.ai Prompt**.
3. Click **Copy Prompt**, paste it into **Claude.ai**, copy Claude's returned JSON, paste it into **Step 2: Paste & Validate Claude JSON Response**, and click **Validate & Import Analysis**.
4. Review your tailored resume tips, technical & HR interview questions, draft outreach message, and learning roadmap.

## Step 9: Track Your Application in Table or Kanban View
1. After applying on the company's portal, click **Track App** on the job card (or **+ Add Application** inside **My Applications**).
2. Link the exact **Linked Resume** you used, change **Status** to `Applied`, enter **Recruiter Contact** and a **Follow-Up Date**, and save.
3. Switch between **Table View** and **Kanban View** (drag-and-drop across all 10 stages) and click **History** anytime to inspect status transitions.

## Step 10: Manage Follow-Up Reminders
1. Open **Follow-ups** in the sidebar. (Note: any Follow-Up Date entered when creating an application auto-creates a reminder here.)
2. Add extra **Assessment deadline**, **Interview preparation**, or **Skill learning** reminders.
3. Filter by **Today's**, **Upcoming**, **Overdue**, and **Completed**, and click the circle icon when done.

## Step 11: Schedule Interviews & Record Feedback
1. Open **Interviews** in the sidebar and click **+ Schedule Interview**.
2. Pick your **Link to Application** to auto-fill Company and Position, choose the **Round** (`Technical Round`, `HR Round`, etc.), **Date**, **Time**, **Mode**, **Meeting Link / Location**, and **Preparation Notes**.
3. After the interview, click **Edit / Feedback** to update the **Outcome** (`Passed`, `Rejected`, etc.) and record lessons learned.

## Step 12: Review Career Analytics & Skill Demand Weekly
1. Open **Career Analytics** in the sidebar.
2. Check **Applications by Month**, **Application Status Distribution**, **Interview Conversion Pipeline**, and **Recorded Rejection Reasons** (log rejection categories whenever an app turns `Rejected`).
3. Scroll to **Skill Demand Tracker** to spot high-demand skills marked **Learn Priority** or **Practice**, then update **My Skills** as you improve.
