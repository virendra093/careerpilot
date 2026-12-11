-- CareerPilot Demonstration Seed Data
-- Note: Only shared skill catalog items and clearly marked demonstration jobs (is_demo = 1)
-- are seeded here. Real candidate user accounts and personal records are never mixed with demo records.

USE careerpilot;

-- Standard Technical & Soft Skill Catalog
INSERT IGNORE INTO skills (name, category, is_custom) VALUES
  ('Java', 'Programming Languages', 0),
  ('JavaScript', 'Programming Languages', 0),
  ('TypeScript', 'Programming Languages', 0),
  ('Python', 'Programming Languages', 0),
  ('C++', 'Programming Languages', 0),
  ('SQL', 'Database', 0),
  ('HTML', 'Frontend', 0),
  ('CSS', 'Frontend', 0),
  ('React', 'Frontend', 0),
  ('Tailwind CSS', 'Frontend', 0),
  ('Redux', 'Frontend', 0),
  ('Node.js', 'Backend', 0),
  ('Express.js', 'Backend', 0),
  ('REST APIs', 'Backend', 0),
  ('Spring Boot', 'Frameworks', 0),
  ('Django', 'Frameworks', 0),
  ('MySQL', 'Database', 0),
  ('PostgreSQL', 'Database', 0),
  ('MongoDB', 'Database', 0),
  ('Redis', 'Database', 0),
  ('Selenium', 'Testing', 0),
  ('Jest', 'Testing', 0),
  ('Postman', 'Testing', 0),
  ('JUnit', 'Testing', 0),
  ('Docker', 'Cloud and DevOps', 0),
  ('AWS', 'Cloud and DevOps', 0),
  ('Linux', 'Cloud and DevOps', 0),
  ('CI/CD', 'Cloud and DevOps', 0),
  ('Git', 'Tools', 0),
  ('VS Code', 'Tools', 0),
  ('Jira', 'Tools', 0),
  ('Communication', 'Soft Skills', 0),
  ('Problem Solving', 'Soft Skills', 0),
  ('System Design Basics', 'Soft Skills', 0);

-- Clearly Identified Demonstration Companies (is_demo = 1)
INSERT IGNORE INTO companies (name, normalized_name, website, industry, headquarters, is_demo) VALUES
  ('Northbridge Systems (Demo)', 'northbridge systems (demo)', 'https://example.com/northbridge', 'Enterprise Software', 'Bengaluru', 1),
  ('Clearledger Tech (Demo)', 'clearledger tech (demo)', 'https://example.com/clearledger', 'Financial Software', 'Pune', 1),
  ('Gridline Cloud (Demo)', 'gridline cloud (demo)', 'https://example.com/gridline', 'Developer Infrastructure', 'Hyderabad', 1);

-- Clearly Identified Demonstration Jobs (is_demo = 1, user_id = NULL, job_source = 'admin')
INSERT INTO jobs (
  user_id, company_id, company_name, company_website, recruiter_info,
  title, normalized_title, location,
  min_experience_months, max_experience_months, experience_text,
  education_requirement, graduation_year_min, graduation_year_max,
  employment_type, work_mode, salary_min, salary_max, salary_currency, salary_disclosed,
  description, apply_url, job_source, posted_date, application_deadline,
  fresher_friendly, asks_for_payment, asks_sensitive_info, is_demo
)
SELECT
  NULL, c.id, 'Northbridge Systems (Demo)', 'https://example.com/northbridge', 'Campus Hiring Team (campus-demo@example.com)',
  'Junior Backend Engineer (Java / MySQL)', 'junior backend engineer (java / mysql)', 'Bengaluru',
  0, 12, '0 - 1 year (Freshers welcome)',
  'B.E. / B.Tech / MCA in Computer Science or related field', 2024, 2026,
  'Full-time', 'Hybrid', 500000.00, 750000.00, 'INR', 1,
  'Demonstration Record: Entry-level backend engineering role focused on building REST APIs, writing parameterized SQL queries, and maintaining relational schemas in MySQL 8. Candidates should understand core Java, HTTP fundamentals, Git workflows, and Postman API testing.',
  'https://example.com/northbridge/careers/jr-backend', 'admin', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 21 DAY),
  1, 0, 0, 1
FROM companies c
WHERE c.normalized_name = 'northbridge systems (demo)'
  AND NOT EXISTS (
    SELECT 1 FROM jobs j WHERE j.normalized_title = 'junior backend engineer (java / mysql)' AND j.is_demo = 1
  );

INSERT INTO jobs (
  user_id, company_id, company_name, company_website, recruiter_info,
  title, normalized_title, location,
  min_experience_months, max_experience_months, experience_text,
  education_requirement, graduation_year_min, graduation_year_max,
  employment_type, work_mode, salary_min, salary_max, salary_currency, salary_disclosed,
  description, apply_url, job_source, posted_date, application_deadline,
  fresher_friendly, asks_for_payment, asks_sensitive_info, is_demo
)
SELECT
  NULL, c.id, 'Clearledger Tech (Demo)', 'https://example.com/clearledger', 'Engineering Talent Desk',
  'Associate Frontend Developer (React)', 'associate frontend developer (react)', 'Pune',
  0, 6, '0 - 6 months',
  'Bachelor degree in Engineering or Science', 2024, 2026,
  'Full-time', 'On-site', 450000.00, 650000.00, 'INR', 1,
  'Demonstration Record: Work closely with product designers and API engineers to build responsive React.js interfaces with Tailwind CSS, accessible forms, and clean state management. Fresh graduates with strong JavaScript, HTML, CSS, and Git portfolio projects are encouraged to apply.',
  'https://example.com/clearledger/careers/assoc-frontend', 'admin', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 18 DAY),
  1, 0, 0, 1
FROM companies c
WHERE c.normalized_name = 'clearledger tech (demo)'
  AND NOT EXISTS (
    SELECT 1 FROM jobs j WHERE j.normalized_title = 'associate frontend developer (react)' AND j.is_demo = 1
  );

INSERT INTO jobs (
  user_id, company_id, company_name, company_website, recruiter_info,
  title, normalized_title, location,
  min_experience_months, max_experience_months, experience_text,
  education_requirement, graduation_year_min, graduation_year_max,
  employment_type, work_mode, salary_min, salary_max, salary_currency, salary_disclosed,
  description, apply_url, job_source, posted_date, application_deadline,
  fresher_friendly, asks_for_payment, asks_sensitive_info, is_demo
)
SELECT
  NULL, c.id, 'Gridline Cloud (Demo)', 'https://example.com/gridline', NULL,
  'QA Automation Trainee', 'qa automation trainee', 'Hyderabad',
  0, 12, '0 - 1 year',
  'B.Tech / B.Sc / BCA', 2023, 2026,
  'Internship', 'Remote', NULL, NULL, 'INR', 0,
  'Demonstration Record: Join the quality engineering group to write automated end-to-end tests using Selenium, verify REST APIs via Postman, and inspect MySQL test datasets. Converts to full-time based on internship evaluation.',
  'https://example.com/gridline/careers/qa-trainee', 'admin', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY),
  1, 0, 0, 1
FROM companies c
WHERE c.normalized_name = 'gridline cloud (demo)'
  AND NOT EXISTS (
    SELECT 1 FROM jobs j WHERE j.normalized_title = 'qa automation trainee' AND j.is_demo = 1
  );

-- Link skills to demonstration jobs
INSERT IGNORE INTO job_skills (job_id, skill_id, requirement_type)
SELECT j.id, s.id, CASE WHEN s.name IN ('Java', 'MySQL', 'REST APIs', 'Git') THEN 'required' ELSE 'preferred' END
FROM jobs j
JOIN skills s ON s.name IN ('Java', 'MySQL', 'REST APIs', 'Git', 'Postman', 'Spring Boot')
WHERE j.normalized_title = 'junior backend engineer (java / mysql)' AND j.is_demo = 1;

INSERT IGNORE INTO job_skills (job_id, skill_id, requirement_type)
SELECT j.id, s.id, CASE WHEN s.name IN ('JavaScript', 'React', 'HTML', 'CSS') THEN 'required' ELSE 'preferred' END
FROM jobs j
JOIN skills s ON s.name IN ('JavaScript', 'React', 'HTML', 'CSS', 'Tailwind CSS', 'Git', 'REST APIs')
WHERE j.normalized_title = 'associate frontend developer (react)' AND j.is_demo = 1;

INSERT IGNORE INTO job_skills (job_id, skill_id, requirement_type)
SELECT j.id, s.id, CASE WHEN s.name IN ('Selenium', 'Postman', 'SQL') THEN 'required' ELSE 'preferred' END
FROM jobs j
JOIN skills s ON s.name IN ('Selenium', 'Postman', 'SQL', 'Java', 'Git')
WHERE j.normalized_title = 'qa automation trainee' AND j.is_demo = 1;
