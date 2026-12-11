import { z } from 'zod';

const optionalHttpUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with http:// or https://' }
  );

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(150),
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, 'Full name is required.').max(150),
  phone: z.string().trim().max(40).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  country: z.string().trim().max(100).optional().nullable(),
  preferred_locations: z.string().trim().max(500).optional().nullable(),
  graduation_degree: z.string().trim().max(120).optional().nullable(),
  branch: z.string().trim().max(120).optional().nullable(),
  college_name: z.string().trim().max(200).optional().nullable(),
  graduation_year: z.coerce.number().int().min(1980).max(2040).optional().nullable(),
  cgpa_percentage: z.string().trim().max(30).optional().nullable(),
  experience_months: z.coerce.number().int().min(0).max(600).default(0),
  is_fresher: z.boolean().default(true),
  preferred_roles: z.string().trim().max(500).optional().nullable(),
  preferred_employment_type: z
    .enum(['Full-time', 'Internship', 'Part-time', 'Contract'])
    .optional()
    .nullable(),
  work_mode: z.enum(['On-site', 'Hybrid', 'Remote', 'Any']).optional().nullable(),
  expected_salary: z.string().trim().max(80).optional().nullable(),
  linkedin_url: optionalHttpUrl,
  github_url: optionalHttpUrl,
  portfolio_url: optionalHttpUrl,
  summary: z.string().trim().max(2000).optional().nullable(),
});

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Database',
  'Frameworks',
  'Testing',
  'Cloud and DevOps',
  'Tools',
  'Soft Skills',
];

export const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const addSkillSchema = z.object({
  skill_id: z.coerce.number().int().positive().optional().nullable(),
  name: z.string().trim().max(100).optional().nullable(),
  category: z.enum(SKILL_CATEGORIES).optional().default('Tools'),
  proficiency_level: z.enum(PROFICIENCY_LEVELS).default('Beginner'),
  years_experience: z.coerce.number().min(0).max(50).default(0),
});

export const updateSkillSchema = z.object({
  proficiency_level: z.enum(PROFICIENCY_LEVELS),
  years_experience: z.coerce.number().min(0).max(50).default(0),
});

export const parseJdSchema = z.object({
  rawText: z.string().trim().min(20, 'Please paste at least 20 characters of job description text.').max(20000),
});

export const jobSchema = z.object({
  title: z.string().trim().min(2, 'Job title is required.').max(200),
  company_name: z.string().trim().min(1, 'Company name is required.').max(200),
  company_website: optionalHttpUrl,
  recruiter_info: z.string().trim().max(255).optional().nullable(),
  location: z.string().trim().max(150).optional().nullable(),
  min_experience_months: z.coerce.number().int().min(0).max(600).optional().nullable(),
  max_experience_months: z.coerce.number().int().min(0).max(600).optional().nullable(),
  experience_text: z.string().trim().max(120).optional().nullable(),
  education_requirement: z.string().trim().max(200).optional().nullable(),
  graduation_year_min: z.coerce.number().int().min(1990).max(2040).optional().nullable(),
  graduation_year_max: z.coerce.number().int().min(1990).max(2040).optional().nullable(),
  employment_type: z.enum(['Full-time', 'Internship', 'Part-time', 'Contract']).default('Full-time'),
  work_mode: z.enum(['On-site', 'Hybrid', 'Remote', 'Unspecified']).default('Unspecified'),
  salary_min: z.coerce.number().min(0).optional().nullable(),
  salary_max: z.coerce.number().min(0).optional().nullable(),
  salary_currency: z.string().trim().max(10).default('INR'),
  description: z.string().trim().min(10, 'Job description is required.').max(20000),
  apply_url: optionalHttpUrl,
  job_source: z.enum(['manual', 'imported', 'admin', 'external_link']).default('manual'),
  posted_date: z.string().trim().optional().nullable(),
  application_deadline: z.string().trim().optional().nullable(),
  fresher_friendly: z.boolean().optional().nullable(),
  asks_for_payment: z.boolean().optional().default(false),
  asks_sensitive_info: z.boolean().optional().default(false),
  allowDuplicate: z.boolean().optional().default(false),
  skills: z
    .array(
      z.object({
        skill_id: z.coerce.number().int().positive().optional().nullable(),
        name: z.string().trim().min(1).max(100),
        category: z.enum(SKILL_CATEGORIES).optional().default('Tools'),
        requirement_type: z.enum(['required', 'preferred']).default('required'),
      })
    )
    .optional()
    .default([]),
});

export const saveJobSchema = z.object({
  job_id: z.coerce.number().int().positive(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const APPLICATION_STATUSES = [
  'Interested',
  'Shortlisted',
  'Ready to Apply',
  'Applied',
  'Assessment',
  'Technical Interview',
  'HR Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

export const applicationCreateSchema = z.object({
  job_id: z.coerce.number().int().positive().optional().nullable(),
  resume_id: z.coerce.number().int().positive().optional().nullable(),
  company_name: z.string().trim().min(1, 'Company name is required.').max(200),
  position_title: z.string().trim().min(1, 'Position title is required.').max(200),
  application_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  status: z.enum(APPLICATION_STATUSES).default('Interested'),
  job_source: z.string().trim().max(100).optional().nullable(),
  recruiter_contact: z.string().trim().max(255).optional().nullable(),
  expected_salary: z.string().trim().max(80).optional().nullable(),
  follow_up_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal('')),
  notes: z.string().trim().max(5000).optional().nullable(),
  rejection_reason: z.string().trim().max(500).optional().nullable(),
  rejection_category: z.string().trim().max(120).optional().nullable(),
});

export const applicationUpdateSchema = applicationCreateSchema.partial().extend({
  status_note: z.string().trim().max(500).optional().nullable(),
});

export const resumeUpdateSchema = z.object({
  title: z.string().trim().min(1).max(180).optional(),
  role_category: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  is_default: z.boolean().optional(),
});

export const aiGeneratePromptSchema = z.object({
  job_id: z.coerce.number().int().positive().optional().nullable(),
  application_id: z.coerce.number().int().positive().optional().nullable(),
  resume_id: z.coerce.number().int().positive().optional().nullable(),
});

export const aiImportSchema = z.object({
  job_id: z.coerce.number().int().positive().optional().nullable(),
  application_id: z.coerce.number().int().positive().optional().nullable(),
  resume_id: z.coerce.number().int().positive().optional().nullable(),
  generated_prompt: z.string().optional().default(''),
  raw_response_json: z.string().trim().min(10, 'Paste the JSON response from Claude.'),
});

export const REMINDER_TYPES = [
  'Application follow-up',
  'Recruiter contact',
  'Assessment deadline',
  'Interview preparation',
  'Resume improvement',
  'Skill learning',
  'Job application deadline',
];

export const reminderSchema = z.object({
  application_id: z.coerce.number().int().positive().optional().nullable(),
  job_id: z.coerce.number().int().positive().optional().nullable(),
  title: z.string().trim().min(2, 'Reminder title is required.').max(200),
  description: z.string().trim().max(2000).optional().nullable(),
  reminder_type: z.enum(REMINDER_TYPES).default('Application follow-up'),
  reminder_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  reminder_time: z.string().trim().max(16).optional().nullable(),
  priority: z.enum(['Low', 'Medium', 'High']).default('Medium'),
  is_completed: z.boolean().optional(),
});

export const reminderUpdateSchema = reminderSchema.partial();

export const INTERVIEW_ROUNDS = [
  'Aptitude',
  'Coding Assessment',
  'Technical Round',
  'Managerial Round',
  'HR Round',
  'Final Discussion',
];

export const interviewSchema = z.object({
  application_id: z.coerce.number().int().positive().optional().nullable(),
  company_name: z.string().trim().min(1, 'Company name is required.').max(200),
  position_title: z.string().trim().min(1, 'Position title is required.').max(200),
  interview_round: z.enum(INTERVIEW_ROUNDS).default('Technical Round'),
  interview_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD date format.'),
  interview_time: z.string().trim().max(16).optional().nullable(),
  interview_mode: z.enum(['Online', 'In-Person', 'Phone']).default('Online'),
  meeting_link_or_location: z.string().trim().max(500).optional().nullable(),
  interviewer_details: z.string().trim().max(255).optional().nullable(),
  preparation_notes: z.string().trim().max(3000).optional().nullable(),
  outcome: z
    .enum(['Scheduled', 'Completed', 'Passed', 'Rejected', 'Rescheduled', 'Cancelled'])
    .default('Scheduled'),
  feedback: z.string().trim().max(3000).optional().nullable(),
});

export const interviewUpdateSchema = interviewSchema.partial();

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required.').max(150),
  email: z.string().trim().email('Please provide a valid email address.').max(255),
  subject: z.string().trim().min(3, 'Subject is required.').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.').max(4000),
});
